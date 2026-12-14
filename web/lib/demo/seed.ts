/* eslint-disable @typescript-eslint/no-explicit-any */
// Sample data for the demo. Every page reads from this instead of a real database.
// Demo logins (any password): homeowner@demo.com and pro@demo.com

export type Row = Record<string, any>;
export type DB = Record<string, Row[]>;

const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();
const monthsAgo = (m: number) => {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - m);
  return d.toISOString().slice(0, 10);
};
const $ = (dollars: number) => dollars * 100;
const img = (name: string) => `/demo/${name}.svg`;

export const DEMO_HOMEOWNER_ID = "user-jordan";
export const DEMO_PRO_ID = "pro-delgado";

const CATEGORIES = [
  ["hvac", "HVAC"],
  ["plumbing", "Plumbing"],
  ["electrical", "Electrical"],
  ["roofing", "Roofing"],
  ["handyman", "Handyman"],
  ["carpentry", "Carpentry"],
  ["drywall", "Drywall"],
  ["painting", "Painting"],
  ["landscaping", "Landscaping"],
  ["general-contracting", "General contracting"],
] as const;

const catId = (slug: string) => CATEGORIES.findIndex(([s]) => s === slug) + 1;

type RateSeed = [title: string, unit: "flat" | "hourly", tier: "small" | "medium" | "large" | null, min: number, max: number | null, desc?: string, cat?: string];
type JobSeed = [title: string, neighborhood: string, monthsBack: number, images: string[], desc: string, cat?: string];

type ProSeed = {
  id: string;
  name: string;
  email: string;
  business: string;
  bio: string;
  zip: string;
  radius: number;
  years: number;
  verified: boolean;
  licenseState: string | null;
  licenseNumber: string | null;
  insured: boolean;
  trades: string[];
  rates: RateSeed[];
  jobs: JobSeed[];
  takesProjects?: boolean;
  projectBlurb?: string;
  crew?: number;
  subsOut?: string;
};

const PROS: ProSeed[] = [
  {
    id: DEMO_PRO_ID,
    name: "Maria Delgado",
    email: "pro@demo.com",
    business: "Delgado Plumbing",
    bio: "Licensed master plumber. Leaks, water heaters, repipes. I show up when I say I will and the price I quote is the price you pay.",
    zip: "78704",
    radius: 20,
    years: 14,
    verified: true,
    licenseState: "TX",
    licenseNumber: "M-41822",
    insured: true,
    trades: ["plumbing"],
    rates: [
      ["Leaky faucet repair", "flat", "small", 120, 180, "Most cartridge and washer swaps. Parts included up to $40."],
      ["Toilet rebuild or replace", "flat", "small", 180, 350, "Rebuild the tank, or install a toilet you've bought."],
      ["Water heater replacement (40–50 gal tank)", "flat", "large", 1600, 2400, "Haul-away of the old unit and permit included."],
      ["Slab leak detection", "flat", "medium", 350, 450],
      ["Hourly service", "hourly", null, 115, null, "For anything that doesn't fit a line above."],
    ],
    jobs: [
      ["Water heater swap", "Bouldin Creek", 1, ["water-heater", "plumbing"], "Replaced a leaking 12-year-old tank with a 50-gallon gas unit. In and out in 5 hours."],
      ["Kitchen sink repipe", "Travis Heights", 2, ["plumbing"], "Old galvanized lines under the sink swapped for PEX. No more brown water."],
    ],
  },
  {
    id: "pro-coolside",
    name: "Dev Patel",
    email: "dev@coolside.demo",
    business: "Coolside Air",
    bio: "AC repair and replacement. Same-day diagnostics in summer. No upsells. If a $40 capacitor fixes it, that's what you pay for.",
    zip: "78745",
    radius: 25,
    years: 9,
    verified: true,
    licenseState: "TX",
    licenseNumber: "TACLA-88213C",
    insured: true,
    trades: ["hvac"],
    rates: [
      ["AC diagnostic visit", "flat", "small", 89, 89, "Credited toward the repair if you go ahead."],
      ["Capacitor replacement", "flat", "small", 160, 220],
      ["Refrigerant recharge (R-410A)", "flat", "medium", 250, 450],
      ["Full system replacement (3-ton)", "flat", "large", 8200, 11500, "Condenser, coil, and air handler. Permit and haul-away included."],
    ],
    jobs: [
      ["3-ton heat pump install", "Westgate", 1, ["hvac"], "Replaced a failing 2004 system with a 16 SEER heat pump."],
      ["Blower motor replacement", "Sunset Valley", 3, ["hvac"], "AC was blowing warm air. Bad blower motor, fixed same day."],
    ],
  },
  {
    id: "pro-brightline",
    name: "Sam Okafor",
    email: "sam@brightline.demo",
    business: "Brightline Electric",
    bio: "Residential electrician. Panel upgrades, EV chargers, flickering lights, and old wiring that worries you.",
    zip: "78702",
    radius: 15,
    years: 11,
    verified: true,
    licenseState: "TX",
    licenseNumber: "ME-30914",
    insured: true,
    trades: ["electrical"],
    rates: [
      ["Outlet or switch replacement", "flat", "small", 95, 140],
      ["Ceiling fan install (existing box)", "flat", "small", 150, 225],
      ["Level 2 EV charger install", "flat", "medium", 650, 1200, "Up to 30 ft from the panel. Permit included."],
      ["200A panel upgrade", "flat", "large", 2800, 4200],
    ],
    jobs: [["EV charger install", "East Cesar Chavez", 1, ["electrical"], "Tesla wall connector on a new 60A circuit, ran through the garage."]],
  },
  {
    id: "pro-highpoint",
    name: "Luis Herrera",
    email: "luis@highpoint.demo",
    business: "Highpoint Roofing",
    bio: "Roof repairs, leaks, and full replacements. I'll get up there and send you photos before quoting anything.",
    zip: "78744",
    radius: 30,
    years: 18,
    verified: true,
    licenseState: "TX",
    licenseNumber: null,
    insured: true,
    trades: ["roofing"],
    rates: [
      ["Roof inspection with photos", "flat", "small", 150, 150, "Credited toward any repair. You keep the photos either way."],
      ["Leak repair (shingle roof)", "flat", "medium", 350, 900],
      ["Full shingle replacement (per square)", "flat", "large", 450, 600, "A typical 1,800 sq ft house is about 22 squares."],
    ],
    jobs: [["Storm damage repair", "Dove Springs", 2, ["roofing"], "Replaced 3 squares of shingles and flashing around the chimney after hail."]],
  },
  {
    id: "pro-fixit",
    name: "Frank Moore",
    email: "frank@fixit.demo",
    business: "Fix-It Frank",
    bio: "The guy you call for the list of little things. Two-hour minimum, and I'll knock out as much of the list as fits.",
    zip: "78757",
    radius: 12,
    years: 22,
    verified: false,
    licenseState: null,
    licenseNumber: null,
    insured: true,
    trades: ["handyman", "drywall", "carpentry"],
    rates: [
      ["Two-hour handyman visit", "flat", "small", 150, 150, "TV mounting, shelves, doors that stick, caulk, you name it.", "handyman"],
      ["Drywall patch (up to 1 sq ft)", "flat", "small", 175, 250, "Patched, textured, and ready to paint.", "drywall"],
      ["Interior door replacement", "flat", "small", 225, 325, undefined, "carpentry"],
      ["Hourly after the first two", "hourly", null, 70, null, undefined, "handyman"],
    ],
    jobs: [
      ["Ceiling stain repair", "Crestview", 1, ["drywall"], "Cut out water-damaged drywall after the leak was fixed, patched, and matched the texture."],
      ["Built-in bookshelf", "Allandale", 4, ["carpentry"], "Painted pine shelves built into an alcove."],
    ],
  },
  {
    id: "pro-oakline",
    name: "Hannah Berg",
    email: "hannah@oakline.demo",
    business: "Oakline Carpentry",
    bio: "Finish carpentry: trim, built-ins, decks, and custom shelving. I sketch it with you before I build it.",
    zip: "78703",
    radius: 20,
    years: 7,
    verified: true,
    licenseState: null,
    licenseNumber: null,
    insured: true,
    trades: ["carpentry"],
    rates: [
      ["Baseboard install (per room)", "flat", "small", 300, 550],
      ["Custom built-in shelving", "flat", "medium", 1800, 4500],
      ["Cedar deck (12×16)", "flat", "large", 9000, 13000],
    ],
    jobs: [
      ["Cedar deck", "Tarrytown", 2, ["deck", "carpentry"], "12×16 cedar deck with built-in bench."],
      ["Mudroom bench and cubbies", "Clarksville", 5, ["carpentry"], "White oak bench with shoe storage and hooks."],
    ],
  },
  {
    id: "pro-freshcoat",
    name: "Tasha Williams",
    email: "tasha@freshcoat.demo",
    business: "Fresh Coat Painting",
    bio: "Interior and exterior painting. Prices include paint, prep, and cleanup. We move the furniture back too.",
    zip: "78723",
    radius: 20,
    years: 10,
    verified: true,
    licenseState: null,
    licenseNumber: null,
    insured: true,
    trades: ["painting", "drywall"],
    rates: [
      ["Paint one bedroom (walls only)", "flat", "small", 450, 700, undefined, "painting"],
      ["Paint whole interior (3-bed house)", "flat", "large", 4800, 7500, undefined, "painting"],
      ["Exterior repaint (1-story)", "flat", "large", 5500, 8500, undefined, "painting"],
      ["Drywall repair before paint", "flat", "small", 150, 300, undefined, "drywall"],
    ],
    jobs: [["Whole-house interior", "Windsor Park", 1, ["painting"], "Walls, ceilings, and trim in a 3-bedroom. Done in 4 days."]],
  },
  {
    id: "pro-greenacre",
    name: "Rosa Jimenez",
    email: "rosa@greenacre.demo",
    business: "Green Acre Landscapes",
    bio: "Native plant landscaping, drip irrigation, and xeriscape conversions that cut your water bill.",
    zip: "78748",
    radius: 25,
    years: 6,
    verified: false,
    licenseState: null,
    licenseNumber: null,
    insured: false,
    trades: ["landscaping"],
    rates: [
      ["Monthly yard maintenance", "flat", "small", 140, 180],
      ["Drip irrigation install (per zone)", "flat", "medium", 600, 900],
      ["Xeriscape front yard conversion", "flat", "large", 6500, 12000],
    ],
    jobs: [["Front yard xeriscape", "Circle C", 3, ["landscaping"], "Replaced turf with native grasses, decomposed granite, and drip lines."]],
  },
  {
    id: "pro-northfield",
    name: "Chris Nguyen",
    email: "chris@northfield.demo",
    business: "Northfield Builders",
    bio: "General contractor for kitchens, baths, and additions. One point of contact and a fixed price before demo starts.",
    zip: "78731",
    radius: 30,
    years: 16,
    verified: true,
    licenseState: "TX",
    licenseNumber: null,
    insured: true,
    trades: ["general-contracting"],
    takesProjects: true,
    projectBlurb:
      "We take on remodels from $25k to $250k. You get a written scope, a fixed price, and a weekly photo update.\nWe don't start demo until every finish is picked.",
    crew: 6,
    subsOut: "Electrical, HVAC",
    rates: [
      ["Remodel design consultation", "flat", "small", 250, 250, "Walk-through and a written scope within a week. Credited if you hire us."],
      ["Bathroom remodel (hall bath)", "flat", "large", 18000, 32000],
      ["Kitchen remodel", "flat", "large", 45000, 90000],
    ],
    jobs: [["Curbless shower conversion", "Rosedale", 3, ["bathroom", "kitchen"], "Part of a full primary bath remodel."]],
  },
];

const GC_PROJECTS = [
  {
    id: "gc-1",
    pro_id: "pro-northfield",
    category_id: catId("general-contracting"),
    title: "Full kitchen remodel",
    scope: "Gutted a 1970s galley kitchen, removed a wall, new cabinets, quartz counters, and lighting.",
    neighborhood: "Northwest Hills",
    completed_on: monthsAgo(1),
    final_cost_cents: $(68000),
    duration_weeks: 9,
    included: "Cabinets, counters, tile, appliances install, electrical, permit",
    media: ["kitchen"],
  },
  {
    id: "gc-2",
    pro_id: "pro-northfield",
    category_id: catId("general-contracting"),
    title: "Primary bath remodel",
    scope: "Tub-to-shower conversion with a curbless shower, new vanity, and heated floors.",
    neighborhood: "Rosedale",
    completed_on: monthsAgo(3),
    final_cost_cents: $(34500),
    duration_weeks: 5,
    included: "Tile, glass, plumbing fixtures, vanity, heated floor",
    media: ["bathroom"],
  },
  {
    id: "gc-3",
    pro_id: "pro-northfield",
    category_id: catId("general-contracting"),
    title: "Garage to guest suite",
    scope: "Converted a 2-car garage into a bedroom with a full bath.",
    neighborhood: "Brentwood",
    completed_on: monthsAgo(6),
    final_cost_cents: $(92000),
    duration_weeks: 14,
    included: "Framing, insulation, mini-split, bathroom, flooring, permit",
    media: ["addition"],
  },
];

const HOMEOWNERS = [
  { id: DEMO_HOMEOWNER_ID, full_name: "Jordan Reyes", email: "homeowner@demo.com", zip: "78704" },
  { id: "user-priya", full_name: "Priya Shah", email: "priya@demo.com", zip: "78745" },
  { id: "user-mike", full_name: "Mike Torres", email: "mike@demo.com", zip: "78702" },
];

const JOB_POSTS = [
  { id: "job-1", homeowner_id: DEMO_HOMEOWNER_ID, cat: "plumbing", description: "Water pooling under the kitchen sink. Looks like it's coming from the shutoff valve.", size_tier: "small", min: 100, max: 300, timing: "this_week", zip: "78704", days: 2, media: ["plumbing"] },
  { id: "job-2", homeowner_id: DEMO_HOMEOWNER_ID, cat: "painting", description: "Repaint two bedrooms and a hallway. Walls only, colors already picked.", size_tier: "medium", min: 900, max: 1500, timing: "flexible", zip: "78704", days: 9, media: [] },
  { id: "job-3", homeowner_id: "user-priya", cat: "hvac", description: "Upstairs is 8 degrees hotter than downstairs. AC runs constantly.", size_tier: "medium", min: null, max: null, timing: "this_week", zip: "78745", days: 1, media: ["hvac"] },
  { id: "job-4", homeowner_id: "user-mike", cat: "electrical", description: "Lights in the living room flicker when the dryer runs.", size_tier: "small", min: 150, max: 400, timing: "next_2_weeks", zip: "78702", days: 3, media: [] },
  { id: "job-5", homeowner_id: "user-mike", cat: "plumbing", description: "Replace a 15-year-old 40 gal gas water heater before it fails.", size_tier: "large", min: 1500, max: 2500, timing: "next_2_weeks", zip: "78702", days: 4, media: ["water-heater"] },
  { id: "job-6", homeowner_id: "user-priya", cat: "drywall", description: "Brown stain on the bedroom ceiling after a roof leak (roof's fixed). Needs patch and paint.", size_tier: "small", min: 200, max: 500, timing: "flexible", zip: "78745", days: 6, media: ["drywall"] },
];

const QUOTES = [
  { job_post_id: "job-1", pro_id: DEMO_PRO_ID, min: 140, max: 180, message: "Probably the compression fitting on the shutoff. I can come Thursday morning.", days: 1 },
  { job_post_id: "job-2", pro_id: "pro-freshcoat", min: 1100, max: 1300, message: "Includes paint, prep and cleanup. Could start next Monday.", days: 7 },
  { job_post_id: "job-3", pro_id: "pro-coolside", min: 89, max: 450, message: "Starts with an $89 diagnostic. Often a dirty coil or low refrigerant for this symptom.", days: 1 },
  { job_post_id: "job-6", pro_id: "pro-fixit", min: 225, max: 300, message: "Patch, texture match, and primer. I'll leave the final paint to you or Tasha.", days: 5 },
  { job_post_id: "job-6", pro_id: "pro-freshcoat", min: 300, max: 400, message: "Patch plus a full repaint of the ceiling so it matches.", days: 4 },
];

const HIRE_POSTS = [
  { id: "hire-1", poster_id: "pro-northfield", cat: "electrical", title: "Licensed electrician for kitchen remodels", description: "Steady sub work on 2–3 kitchens a month. Rough-in and finish.", hire_type: "subcontract", pay_unit: "per_job", min: 3500, max: 6000, zip: "78731", starts: "Next month", duration: "Ongoing", license: true, insurance: true, tools: true, days: 3 },
  { id: "hire-2", poster_id: "pro-northfield", cat: "drywall", title: "Drywall finisher, 3-week project", description: "Garage conversion, about 1,200 sq ft. Hang, tape, and level 4 finish.", hire_type: "day_rate", pay_unit: "daily", min: 280, max: 340, zip: "78757", starts: "Jan 6", duration: "3 weeks", license: false, insurance: true, tools: true, days: 5 },
  { id: "hire-3", poster_id: "pro-coolside", cat: "hvac", title: "HVAC install helper", description: "Full-time helper for installs. Will train. Need a valid license and to be able to lift 75 lb.", hire_type: "employee", pay_unit: "hourly", min: 22, max: 28, zip: "78745", starts: "ASAP", duration: null, license: false, insurance: false, tools: false, days: 2 },
  { id: "hire-4", poster_id: DEMO_PRO_ID, cat: "plumbing", title: "Plumbing apprentice", description: "Looking for an apprentice to ride along on service calls. Steady work, lots to learn.", hire_type: "employee", pay_unit: "hourly", min: 20, max: 25, zip: "78704", starts: "Flexible", duration: null, license: false, insurance: false, tools: false, days: 8 },
];

export function seed(): DB {
  const db: DB = {
    categories: [],
    profiles: [],
    pros: [],
    pro_categories: [],
    rate_items: [],
    portfolio_items: [],
    portfolio_media: [],
    gc_projects: [],
    gc_project_media: [],
    job_posts: [],
    job_post_media: [],
    quotes: [],
    hire_posts: [],
    hire_applications: [],
    conversations: [],
    messages: [],
    saved_pros: [],
  };

  CATEGORIES.forEach(([slug, name], i) => db.categories.push({ id: i + 1, slug, name, sort_order: i }));

  HOMEOWNERS.forEach((h, i) => db.profiles.push({ ...h, role: "homeowner", created_at: daysAgo(60 + i) }));

  PROS.forEach((p, pi) => {
    db.profiles.push({ id: p.id, full_name: p.name, email: p.email, role: "pro", zip: p.zip, created_at: daysAgo(200 - pi) });
    db.pros.push({
      id: p.id,
      business_name: p.business,
      bio: p.bio,
      service_zip: p.zip,
      service_radius_miles: p.radius,
      years_experience: p.years,
      license_verified: p.verified,
      license_number: p.licenseNumber,
      license_state: p.licenseState,
      insured: p.insured,
      takes_projects: p.takesProjects ?? false,
      project_blurb: p.projectBlurb ?? null,
      crew_size: p.crew ?? null,
      subs_out: p.subsOut ?? null,
      created_at: daysAgo(200 - pi),
    });
    p.trades.forEach((t) => db.pro_categories.push({ pro_id: p.id, category_id: catId(t) }));
    p.rates.forEach(([title, unit, tier, min, max, desc, cat], ri) =>
      db.rate_items.push({
        id: `${p.id}-rate-${ri}`,
        pro_id: p.id,
        title,
        description: desc ?? null,
        category_id: catId(cat ?? p.trades[0]),
        unit,
        size_tier: tier,
        price_min_cents: $(min),
        price_max_cents: max == null ? null : $(max),
        sort_order: ri,
        created_at: daysAgo(100),
      })
    );
    p.jobs.forEach(([title, neighborhood, months, images, desc, cat], ji) => {
      const jobId = `${p.id}-job-${ji}`;
      db.portfolio_items.push({
        id: jobId,
        pro_id: p.id,
        category_id: catId(cat ?? p.trades[0]),
        title,
        neighborhood,
        completed_on: monthsAgo(months),
        description: desc,
        created_at: daysAgo(months * 30),
      });
      images.forEach((name, mi) =>
        db.portfolio_media.push({
          id: `${jobId}-m${mi}`,
          portfolio_item_id: jobId,
          kind: "photo",
          storage_path: img(name),
          duration_seconds: null,
          sort_order: mi,
        })
      );
    });
  });

  GC_PROJECTS.forEach(({ media, ...g }, gi) => {
    db.gc_projects.push({ ...g, created_at: daysAgo(30 * (gi + 1)) });
    media.forEach((name, mi) =>
      db.gc_project_media.push({ id: `${g.id}-m${mi}`, project_id: g.id, kind: "photo", storage_path: img(name), sort_order: mi })
    );
  });

  JOB_POSTS.forEach((j) => {
    db.job_posts.push({
      id: j.id,
      homeowner_id: j.homeowner_id,
      category_id: catId(j.cat),
      description: j.description,
      size_tier: j.size_tier,
      budget_min_cents: j.min == null ? null : $(j.min),
      budget_max_cents: j.max == null ? null : $(j.max),
      timing: j.timing,
      zip: j.zip,
      status: "open",
      created_at: daysAgo(j.days),
    });
    j.media.forEach((name, mi) =>
      db.job_post_media.push({ id: `${j.id}-m${mi}`, job_post_id: j.id, kind: "photo", storage_path: img(name) })
    );
  });

  QUOTES.forEach((q, i) =>
    db.quotes.push({
      id: `quote-${i + 1}`,
      job_post_id: q.job_post_id,
      pro_id: q.pro_id,
      price_min_cents: $(q.min),
      price_max_cents: $(q.max),
      message: q.message,
      status: "sent",
      created_at: daysAgo(q.days),
    })
  );

  HIRE_POSTS.forEach((h) =>
    db.hire_posts.push({
      id: h.id,
      poster_id: h.poster_id,
      category_id: catId(h.cat),
      title: h.title,
      description: h.description,
      hire_type: h.hire_type,
      pay_unit: h.pay_unit,
      pay_min_cents: $(h.min),
      pay_max_cents: $(h.max),
      zip: h.zip,
      starts: h.starts,
      duration: h.duration,
      needs_license: h.license,
      needs_insurance: h.insurance,
      needs_tools: h.tools,
      status: "open",
      created_at: daysAgo(h.days),
    })
  );

  db.hire_applications.push({ id: "app-1", hire_post_id: "hire-2", pro_id: "pro-fixit", message: "22 years of drywall. Available from Jan 6.", created_at: daysAgo(2) });

  // A conversation between the demo homeowner and the demo pro.
  db.conversations.push({ id: "convo-1", homeowner_id: DEMO_HOMEOWNER_ID, pro_id: DEMO_PRO_ID, job_post_id: "job-1", created_at: daysAgo(1) });
  db.conversations.push({ id: "convo-2", homeowner_id: DEMO_HOMEOWNER_ID, pro_id: "pro-freshcoat", job_post_id: "job-2", created_at: daysAgo(6) });
  const msgs: [string, string, string, number][] = [
    ["convo-1", DEMO_HOMEOWNER_ID, "Hi Maria, saw your quote. Is Thursday morning still open?", 1.0],
    ["convo-1", DEMO_PRO_ID, "Yes! I can be there at 9. Leave the cabinet under the sink cleared out if you can.", 0.9],
    ["convo-1", DEMO_HOMEOWNER_ID, "Perfect, see you then.", 0.8],
    ["convo-2", "pro-freshcoat", "Thanks for posting. Are the colors Sherwin-Williams or Behr?", 6.0],
    ["convo-2", DEMO_HOMEOWNER_ID, "Sherwin-Williams. Agreeable Gray in both bedrooms.", 5.5],
  ];
  msgs.forEach(([conversation_id, sender_id, body, d], i) =>
    db.messages.push({ id: `msg-${i + 1}`, conversation_id, sender_id, body, created_at: daysAgo(d) })
  );

  db.saved_pros.push({ homeowner_id: DEMO_HOMEOWNER_ID, pro_id: "pro-coolside", created_at: daysAgo(3) });

  return db;
}
