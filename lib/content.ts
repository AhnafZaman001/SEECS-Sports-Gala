import { createClient } from "@supabase/supabase-js";
import { supabaseKey, supabaseUrl } from "./env";
import { SPORTRON_URL } from "./links";
import { getSettings } from "./settings";

export type Rep = {
  id: string; name: string; batch: string; email: string;
  photo_url: string; photo_public_id: string; sort_order: number;
};
export type Media = {
  id: string; section: "gala" | "pregala"; kind: "image" | "video";
  url: string; public_id: string; caption: string;
};
export type Sponsor = {
  id: string; name: string; tier: string; website: string;
  logo_url: string; logo_public_id: string; sort_order: number;
};
export type Post = { id: string; title: string; body: string; event_date: string | null };

const anon = () => createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });

// Each reader returns null on failure so pages can tell "broken" apart from "empty".
function result<T>(label: string, r: { data: unknown; error: { message: string } | null }): T[] | null {
  if (r.error) console.error(`Could not load ${label}:`, r.error.message);
  return r.error ? null : (r.data as T[]);
}

export const getReps = async () =>
  result<Rep>("reps", await anon().from("batch_reps").select("*").order("sort_order").order("batch"));

export const getSponsors = async () =>
  result<Sponsor>("sponsors", await anon().from("sponsors").select("*").order("sort_order").order("name"));

export const getPosts = async () =>
  result<Post>(
    "pre-gala posts",
    await anon()
      .from("pregala_posts")
      .select("*")
      .order("event_date", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false }),
  );

export const getMedia = async (section: Media["section"], limit = 120) =>
  result<Media>(
    "media",
    await anon()
      .from("media_items")
      .select("*")
      .eq("section", section)
      .order("created_at", { ascending: false })
      .limit(limit),
  );

export async function getSportronLinks() {
  const s = await getSettings();
  return {
    teams: s?.sportron_teams_url || SPORTRON_URL,
    schedule: s?.sportron_schedule_url || SPORTRON_URL,
    results: s?.sportron_results_url || SPORTRON_URL,
  };
}
