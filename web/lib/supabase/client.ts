import { createDemoClient } from "@/lib/demo/client";

// Demo mode: no Supabase. Everything runs against sample data in the browser.
// See lib/demo/ for the fake client and the sample data.
export function createClient() {
  return createDemoClient();
}
