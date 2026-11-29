import Link from "next/link";
import AdminNav from "@/components/AdminNav";
import Page from "@/components/Page";
import { requireAdmin } from "@/lib/admin";
import type { Application, Status } from "@/lib/types";
import { reviewApplication } from "./actions";

const STATUSES: Status[] = ["pending", "approved", "rejected"];

export default async function Applications({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { supabase, email } = await requireAdmin();
  const requested = (await searchParams).status;
  const status = STATUSES.find((s) => s === requested) ?? "pending";

  const { data, error } = await supabase
    .from("stall_applications")
    .select("*")
    .eq("status", status)
    .order("created_at", { ascending: false })
    .limit(200);
  const applications = (data ?? []) as Application[];

  // Short-lived links to the private payment proofs.
  const links = new Map<string, string>();
  if (applications.length) {
    const signed = await supabase.storage
      .from("payment-proofs")
      .createSignedUrls(applications.map((a) => a.proof_path), 600);
    signed.data?.forEach((s) => s.path && s.signedUrl && links.set(s.path, s.signedUrl));
  }

  return (
    <Page wide>
      <AdminNav email={email} />
      <h1>Stall applications</h1>
      <nav className="actions" aria-label="Filter by status">
        {STATUSES.map((s) => (
          <Link key={s} href={`/admin?status=${s}`} className={`button button-small ${s === status ? "" : "button-ghost"}`}>
            {s}
          </Link>
        ))}
      </nav>
      {error && <p className="notice" role="alert">Could not load applications.</p>}
      {!error && !applications.length && <p className="muted">No {status} applications.</p>}
      <div className="cards">
        {applications.map((a) => (
          <article className="panel" key={a.id}>
            <h3>{a.stall_name}</h3>
            <span className={`badge badge-${a.status}`}>{a.stall_type} · {a.status}</span>
            <dl className="details">
              <dt>Owner</dt><dd>{a.owner_name}</dd>
              <dt>Phone</dt><dd>{a.phone}</dd>
              <dt>Email</dt><dd>{a.email}</dd>
              {a.cms_id && (<><dt>CMS ID</dt><dd>{a.cms_id}</dd></>)}
              {a.batch && (<><dt>Batch</dt><dd>{a.batch}</dd></>)}
              {a.cnic && (<><dt>CNIC</dt><dd>{a.cnic}</dd></>)}
              <dt>Team</dt><dd>{a.team_size ?? 1} {a.team_size === 1 ? "person" : "people"}</dd>
              <dt>Selling</dt><dd>{a.category}: {a.description}</dd>
              <dt>Code</dt><dd>{a.reference_code}</dd>
              <dt>Sent</dt>
              <dd>{new Date(a.created_at).toLocaleString("en-PK", { timeZone: "Asia/Karachi" })}</dd>
              {a.reviewed_by && (<><dt>Reviewed by</dt><dd>{a.reviewed_by}</dd></>)}
            </dl>
            {links.has(a.proof_path) ? (
              <a href={links.get(a.proof_path)} target="_blank" rel="noopener noreferrer">View payment proof</a>
            ) : (
              <span className="muted">Payment proof unavailable</span>
            )}
            <form action={reviewApplication} className="form">
              <input type="hidden" name="id" value={a.id} />
              <label className="field">Note to applicant
                <input name="admin_note" maxLength={300} defaultValue={a.admin_note} />
              </label>
              <div className="actions">
                {a.status !== "approved" && (
                  <button className="button button-small" name="status" value="approved">Approve</button>
                )}
                {a.status !== "rejected" && (
                  <button className="button button-small button-ghost" name="status" value="rejected">Reject</button>
                )}
                {a.status !== "pending" && (
                  <button className="button button-small button-ghost" name="status" value="pending">Back to pending</button>
                )}
              </div>
            </form>
          </article>
        ))}
      </div>
    </Page>
  );
}
