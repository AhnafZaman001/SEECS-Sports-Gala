"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { createClient } from "@/lib/supabase-server";

const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function reviewApplication(form: FormData) {
  const { supabase } = await requireAdmin();
  const status = text(form, "status");
  if (!["pending", "approved", "rejected"].includes(status)) throw new Error("Invalid status");
  const { data, error } = await supabase
    .from("stall_applications")
    .update({ status, admin_note: text(form, "admin_note").slice(0, 300) })
    .eq("id", text(form, "id"))
    .select("id");
  if (error || !data?.length) throw new Error("Could not update the application");
  revalidatePath("/admin");
}

export async function saveSettings(form: FormData) {
  const { supabase } = await requireAdmin();
  const fee = (name: string) => {
    const value = text(form, name);
    if (value === "") return null;
    const number = Number(value);
    if (!Number.isInteger(number) || number < 0 || number > 10_000_000) throw new Error("Invalid fee");
    return number;
  };
  const { error } = await supabase
    .from("settings")
    .update({
      registration_open: form.get("registration_open") === "on",
      student_fee: fee("student_fee"),
      external_fee: fee("external_fee"),
      bank_name: text(form, "bank_name"),
      account_title: text(form, "account_title"),
      account_number: text(form, "account_number"),
      payment_note: text(form, "payment_note"),
      sportron_teams_url: text(form, "sportron_teams_url"),
      sportron_schedule_url: text(form, "sportron_schedule_url"),
      sportron_results_url: text(form, "sportron_results_url"),
    })
    .eq("id", 1);
  if (error) redirect("/admin/settings?error=save");
  revalidatePath("/admin/settings");
  redirect("/admin/settings?saved=1");
}

export async function addAdmin(form: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("admins").insert({ email: text(form, "email").toLowerCase() });
  if (error && error.code !== "23505") redirect("/admin/settings?error=admin");
  revalidatePath("/admin/settings");
}

export async function removeAdmin(form: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("admins").delete().eq("email", text(form, "email"));
  if (error) redirect("/admin/settings?error=admin");
  revalidatePath("/admin/settings");
}
