import { createClient } from "@supabase/supabase-js";
import { supabaseKey, supabaseUrl } from "./env";
import type { Settings, StallType } from "./types";

export async function getSettings(): Promise<Settings | null> {
  const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });
  const { data, error } = await supabase.from("settings").select("*").eq("id", 1).single();
  if (error) console.error("Could not load settings:", error.message);
  return data;
}

export const feeFor = (s: Settings | null, type: StallType) =>
  (type === "student" ? s?.student_fee : s?.external_fee) ?? null;

export const formatFee = (fee: number | null) =>
  fee === null ? "TBA" : `Rs ${fee.toLocaleString("en-PK")}`;
