/* eslint-disable @typescript-eslint/no-unused-vars */
import { createDemoClient } from "./client";

// Drop-in for `createClient` from "@supabase/supabase-js" in server pages.
// The URL and key are ignored; data comes from the demo sample set.
export function createClient(_url?: string, _key?: string) {
  return createDemoClient();
}
