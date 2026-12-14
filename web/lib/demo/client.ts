/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
// A stand-in for the Supabase client that runs entirely in memory.
// It understands the subset of the Supabase API this app uses:
// from().select/insert/update/upsert/delete with eq/neq/in/not/is/gte/lte,
// order, limit, single, maybeSingle; nested selects like "pros(rate_items(*))";
// auth (sign up / log in / log out / getUser); storage upload/remove; and a
// no-op realtime channel. In the browser, data and the signed-in user are
// saved to localStorage so changes survive page reloads.

import { seed, type DB, type Row } from "./seed";

const DB_KEY = "fw-demo-db-v1";
const USER_KEY = "fw-demo-user";
const isBrowser = typeof window !== "undefined";

// ---------- storage of the whole database ----------

let browserDb: DB | null = null;

function loadDb(): DB {
  if (!isBrowser) return seed(); // server: fresh sample data every request
  if (browserDb) return browserDb;
  try {
    const raw = localStorage.getItem(DB_KEY);
    browserDb = raw ? (JSON.parse(raw) as DB) : seed();
  } catch {
    browserDb = seed();
  }
  return browserDb;
}

function saveDb(db: DB) {
  if (!isBrowser) return;
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    // storage full; keep working in memory
  }
}

export function resetDemoData() {
  if (!isBrowser) return;
  localStorage.removeItem(DB_KEY);
  browserDb = null;
}

// ---------- relationships between tables ----------

// Child tables that point back at a parent: child -> column holding the parent's id.
const CHILD_FK: Record<string, string> = {
  pro_categories: "pro_id",
  rate_items: "pro_id",
  portfolio_items: "pro_id",
  gc_projects: "pro_id",
  portfolio_media: "portfolio_item_id",
  gc_project_media: "project_id",
  job_post_media: "job_post_id",
  quotes: "job_post_id",
  messages: "conversation_id",
  hire_applications: "hire_post_id",
};

// Parent tables a row points at: parent -> column on the row holding its id.
const PARENT_FK: Record<string, string> = {
  categories: "category_id",
  job_posts: "job_post_id",
  pros: "pro_id",
  profiles: "id", // pros.id === profiles.id
};

// Stand-in for Supabase's row-level security: private rows are only
// visible to the people they belong to.
function canSee(db: DB, tableName: string, row: Row): boolean {
  const me = currentUserId();
  switch (tableName) {
    case "conversations":
      return me != null && (row.homeowner_id === me || row.pro_id === me);
    case "messages": {
      const convo = table(db, "conversations").find((c) => c.id === row.conversation_id);
      return !!convo && canSee(db, "conversations", convo);
    }
    case "saved_pros":
      return me != null && row.homeowner_id === me;
    case "hire_applications": {
      if (me == null) return false;
      const post = table(db, "hire_posts").find((h) => h.id === row.hire_post_id);
      return row.pro_id === me || post?.poster_id === me;
    }
    default:
      return true;
  }
}

function table(db: DB, name: string): Row[] {
  return (db[name] ??= []);
}

// ---------- select string parsing ----------

type Field = { kind: "star" } | { kind: "col"; name: string } | { kind: "embed"; name: string; fields: Field[] };

function splitTop(s: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of s) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out.map((x) => x.trim()).filter(Boolean);
}

function parseSelect(s: string): Field[] {
  return splitTop(s.replace(/\s+/g, " ")).map((part) => {
    if (part === "*") return { kind: "star" } as Field;
    const open = part.indexOf("(");
    if (open === -1) return { kind: "col", name: part.trim() } as Field;
    let name = part.slice(0, open).trim();
    if (name.includes(":")) name = name.split(":")[1]; // alias:table
    name = name.split("!")[0]; // table!fk_hint
    return { kind: "embed", name, fields: parseSelect(part.slice(open + 1, part.lastIndexOf(")"))) } as Field;
  });
}

function project(db: DB, tableName: string, row: Row, fields: Field[]): Row {
  const out: Row = {};
  for (const f of fields) {
    if (f.kind === "star") Object.assign(out, row);
    else if (f.kind === "col") out[f.name] = row[f.name] ?? null;
    else {
      const childFk = CHILD_FK[f.name];
      const parentFk = PARENT_FK[f.name];
      if (parentFk && (f.name === "profiles" ? tableName === "pros" : parentFk in row)) {
        const key = f.name === "profiles" ? row.id : row[parentFk];
        const hit = table(db, f.name).find((r) => r.id === key);
        out[f.name] = hit ? project(db, f.name, hit, f.fields) : null;
      } else if (childFk) {
        out[f.name] = table(db, f.name)
          .filter((r) => r[childFk] === row.id && canSee(db, f.name, r))
          .map((r) => project(db, f.name, r, f.fields));
      } else {
        out[f.name] = null;
      }
    }
  }
  return out;
}

// ---------- query builder ----------

type Err = { message: string } | null;
// Loose on purpose: callers treat it as a row, a list of rows, or cast it.
type Data = any[] & { [key: string]: any };
type Result<D = Data> = { data: D; error: Err; count?: number | null };
type Filter = (r: Row) => boolean;

function newId(tableName: string, db: DB): string | number {
  if (tableName === "categories") return Math.max(0, ...table(db, tableName).map((r) => Number(r.id))) + 1;
  return isBrowser && crypto?.randomUUID ? crypto.randomUUID() : `id-${Math.random().toString(36).slice(2)}`;
}

function withDefaults(tableName: string, row: Row, db: DB): Row {
  const base: Row = { id: newId(tableName, db), created_at: new Date().toISOString() };
  if (tableName === "job_posts" || tableName === "hire_posts") base.status = "open";
  if (tableName === "quotes") base.status = "sent";
  if (tableName === "pro_categories" || tableName === "saved_pros") delete base.id;
  return { ...base, ...row };
}

class Query<D = Data> implements PromiseLike<Result<D>> {
  private filters: Filter[] = [];
  private orders: { col: string; asc: boolean; nullsFirst: boolean }[] = [];
  private max: number | null = null;
  private fields: Field[] | null = null;
  private mode: "many" | "single" | "maybe" = "many";
  private action: "select" | "insert" | "update" | "upsert" | "delete" = "select";
  private payload: Row[] = [];
  private patch: Row = {};

  constructor(private db: DB, private name: string) {}

  select(cols = "*") {
    this.fields = parseSelect(cols);
    return this;
  }
  insert(rows: Row | Row[]) {
    this.action = "insert";
    this.payload = Array.isArray(rows) ? rows : [rows];
    return this;
  }
  upsert(rows: Row | Row[]) {
    this.action = "upsert";
    this.payload = Array.isArray(rows) ? rows : [rows];
    return this;
  }
  update(patch: Row) {
    this.action = "update";
    this.patch = patch;
    return this;
  }
  delete() {
    this.action = "delete";
    return this;
  }

  eq(col: string, v: any) {
    this.filters.push((r) => String(r[col]) === String(v));
    return this;
  }
  neq(col: string, v: any) {
    this.filters.push((r) => String(r[col]) !== String(v));
    return this;
  }
  in(col: string, vs: any[]) {
    const set = new Set(vs.map(String));
    this.filters.push((r) => set.has(String(r[col])));
    return this;
  }
  is(col: string, v: any) {
    this.filters.push((r) => (r[col] ?? null) === v);
    return this;
  }
  not(col: string, op: string, v: any) {
    if (op === "is") this.filters.push((r) => (r[col] ?? null) !== v);
    else if (op === "eq") this.filters.push((r) => String(r[col]) !== String(v));
    return this;
  }
  gte(col: string, v: any) {
    this.filters.push((r) => r[col] != null && r[col] >= v);
    return this;
  }
  lte(col: string, v: any) {
    this.filters.push((r) => r[col] != null && r[col] <= v);
    return this;
  }
  order(col: string, opts: { ascending?: boolean; nullsFirst?: boolean } = {}) {
    const asc = opts.ascending ?? true;
    this.orders.push({ col, asc, nullsFirst: opts.nullsFirst ?? !asc });
    return this;
  }
  limit(n: number) {
    this.max = n;
    return this;
  }
  // One row back, so loosen the type to a single row.
  single(): Query<any> {
    this.mode = "single";
    return this;
  }
  maybeSingle(): Query<any> {
    this.mode = "maybe";
    return this;
  }

  private matches(r: Row) {
    return this.filters.every((f) => f(r));
  }

  private run(): Result<D> {
    return this.exec() as Result<D>;
  }

  private exec(): { data: any; error: Err; count?: number | null } {
    const rows = table(this.db, this.name);
    let affected: Row[] = [];

    if (this.action === "insert") {
      affected = this.payload.map((p) => withDefaults(this.name, p, this.db));
      rows.push(...affected);
      saveDb(this.db);
    } else if (this.action === "upsert") {
      for (const p of this.payload) {
        const existing = rows.find((r) => p.id != null && r.id === p.id);
        if (existing) {
          Object.assign(existing, p);
          affected.push(existing);
        } else {
          const row = withDefaults(this.name, p, this.db);
          rows.push(row);
          affected.push(row);
        }
      }
      saveDb(this.db);
    } else if (this.action === "update") {
      affected = rows.filter((r) => this.matches(r));
      affected.forEach((r) => Object.assign(r, this.patch));
      saveDb(this.db);
    } else if (this.action === "delete") {
      affected = rows.filter((r) => this.matches(r));
      this.db[this.name] = rows.filter((r) => !affected.includes(r));
      saveDb(this.db);
    } else {
      affected = rows.filter((r) => this.matches(r) && canSee(this.db, this.name, r));
      if (this.orders.length) {
        affected = [...affected].sort((a, b) => {
          for (const o of this.orders) {
            const x = a[o.col] ?? null;
            const y = b[o.col] ?? null;
            if (x === y) continue;
            if (x === null) return o.nullsFirst ? -1 : 1;
            if (y === null) return o.nullsFirst ? 1 : -1;
            const c = x < y ? -1 : 1;
            return o.asc ? c : -c;
          }
          return 0;
        });
      }
      if (this.max != null) affected = affected.slice(0, this.max);
    }

    // Writes return nothing unless .select() was chained.
    if (this.action !== "select" && !this.fields) return { data: null, error: null };

    const fields = this.fields ?? [{ kind: "star" } as Field];
    const data = affected.map((r) => project(this.db, this.name, r, fields));

    if (this.mode === "single") {
      if (data.length !== 1) return { data: null, error: { message: "Expected exactly one row." } };
      return { data: data[0], error: null };
    }
    if (this.mode === "maybe") return { data: data[0] ?? null, error: null };
    return { data, error: null, count: data.length };
  }

  then<A = Result<D>, B = never>(ok?: ((v: Result<D>) => A | PromiseLike<A>) | null, bad?: ((e: any) => B | PromiseLike<B>) | null) {
    return Promise.resolve()
      .then(() => this.run())
      .then(ok, bad);
  }
}

// ---------- auth ----------

function currentUserId(): string | null {
  return isBrowser ? localStorage.getItem(USER_KEY) : null;
}

function userFor(db: DB, id: string | null) {
  if (!id) return null;
  const profile = table(db, "profiles").find((p) => p.id === id);
  if (!profile) return null;
  return { id, email: profile.email, user_metadata: { full_name: profile.full_name, role: profile.role } };
}

// ---------- uploaded files (kept for this browser session only) ----------

const blobs: Record<string, string> = isBrowser ? ((window as any).__fwBlobs ??= {}) : {};

export function demoFileUrl(path: string): string | null {
  return blobs[path] ?? null;
}

// ---------- the client ----------

export function createDemoClient() {
  const db = loadDb();

  return {
    from: (name: string) => new Query(db, name),

    auth: {
      async getUser() {
        return { data: { user: userFor(db, currentUserId()) }, error: null };
      },
      async getSession() {
        const user = userFor(db, currentUserId());
        return { data: { session: user ? { user } : null }, error: null };
      },
      async signInWithPassword({ email }: { email: string; password: string }) {
        const profile = table(db, "profiles").find((p) => p.email?.toLowerCase() === email.trim().toLowerCase());
        if (!profile) return { data: { user: null, session: null }, error: { message: "Invalid login credentials" } };
        localStorage.setItem(USER_KEY, profile.id);
        const user = userFor(db, profile.id);
        return { data: { user, session: { user } }, error: null };
      },
      async signUp({ email, options }: { email: string; password: string; options?: { data?: Row } }) {
        const clean = email.trim().toLowerCase();
        if (table(db, "profiles").some((p) => p.email?.toLowerCase() === clean)) {
          return { data: { user: null, session: null }, error: { message: "That email already has an account." } };
        }
        const id = newId("profiles", db) as string;
        table(db, "profiles").push({
          id,
          email: clean,
          full_name: options?.data?.full_name ?? "",
          role: options?.data?.role ?? "homeowner",
          zip: null,
          created_at: new Date().toISOString(),
        });
        saveDb(db);
        localStorage.setItem(USER_KEY, id);
        const user = userFor(db, id);
        return { data: { user, session: { user } }, error: null };
      },
      async signOut() {
        if (isBrowser) localStorage.removeItem(USER_KEY);
        return { error: null };
      },
      onAuthStateChange() {
        return { data: { subscription: { unsubscribe() {} } } };
      },
    },

    storage: {
      from: (_bucket: string) => ({
        async upload(path: string, file: Blob, _opts?: Row): Promise<{ data: { path: string } | null; error: Err }> {
          if (isBrowser) blobs[path] = URL.createObjectURL(file);
          return { data: { path }, error: null };
        },
        async remove(paths: string[]): Promise<{ data: null; error: Err }> {
          paths.forEach((p) => delete blobs[p]);
          return { data: null, error: null };
        },
        getPublicUrl(path: string) {
          return { data: { publicUrl: blobs[path] ?? path } };
        },
      }),
    },

    // Realtime isn't simulated; the sender already sees their own message.
    channel(_name: string) {
      const ch: { on: (event: string, filter: Row, cb: (payload: { new: Row }) => void) => typeof ch; subscribe: () => typeof ch } = {
        on: () => ch,
        subscribe: () => ch,
      };
      return ch;
    },
    removeChannel(_ch: unknown) {},
  };
}
