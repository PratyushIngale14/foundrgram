import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://pqykvuzjolwlwmbarrvg.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBxeWt2dXpqb2x3bHdtYmFycnZnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIwOTQ5MDgsImV4cCI6MjA5NzY3MDkwOH0._cUzHE2aJ921q3BNyFk0WL_cxxdTwZqc_r5ZBBdcEjU";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Per-browser identity stays local so each phone remembers who it is.
const LOCAL_KEYS = new Set(["fg3_me"]);

export const storage = {
  async get(key /*, shared */) {
    if (LOCAL_KEYS.has(key)) {
      const v = localStorage.getItem(key);
      return v != null ? { value: v } : null;
    }
    const { data, error } = await supabase
      .from("gamestate").select("value").eq("key", key).maybeSingle();
    if (error) { console.error("storage.get", error); return null; }
    return data ? { value: JSON.stringify(data.value) } : null;
  },
  async set(key, value /*, shared */) {
    if (LOCAL_KEYS.has(key)) { localStorage.setItem(key, value); return true; }
    const { error } = await supabase
      .from("gamestate").upsert({ key, value: JSON.parse(value) });
    if (error) { console.error("storage.set", error); return false; }
    return true;
  },
};
