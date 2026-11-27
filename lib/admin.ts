import { redirect } from "next/navigation";
import { createClient } from "./supabase-server";

// Row-level security is the real guard; this keeps non-admins off the pages.
export async function requireAdmin() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/admin/login");
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) redirect("/admin/login?denied=1");
  return { supabase, email: auth.user.email ?? "" };
}
