import type { Metadata } from "next";
import Page from "@/components/Page";
import { createClient } from "@/lib/supabase-server";

export const metadata: Metadata = { title: "Stall status", robots: { index: false } };

type Result = { stall_name: string; stall_type: string; status: string; admin_note: string };

export default async function StallStatus({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const { code: raw } = await searchParams;
  const code = typeof raw === "string" ? raw.trim().slice(0, 20) : "";
  let result: Result | undefined;
  let failed = false;
  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("get_stall_status", { p_code: code });
    failed = Boolean(error);
    result = (data as Result[] | null)?.[0];
  }

  return (
    <Page chapter="06">
      <h1>Stall status</h1>
      <form className="form" method="get">
        <label className="field">Reference code
          <input name="code" required defaultValue={code} maxLength={20} autoCapitalize="characters" />
        </label>
        <button className="button">Check</button>
      </form>
      {failed && <p className="notice" role="alert">Could not check right now. Please try again.</p>}
      {code && !failed && !result && <p className="notice" role="alert">No application found for that code.</p>}
      {result && (
        <section className="panel">
          <h2>{result.stall_name}</h2>
          <p className="muted">{result.stall_type === "student" ? "Student stall" : "External stall"}</p>
          <span className={`badge badge-${result.status}`}>
            {result.status === "pending" ? "Under review" : result.status}
          </span>
          {result.admin_note && <p>Note from organizers: {result.admin_note}</p>}
        </section>
      )}
    </Page>
  );
}
