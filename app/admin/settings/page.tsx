import AdminNav from "@/components/AdminNav";
import Page from "@/components/Page";
import { requireAdmin } from "@/lib/admin";
import type { Settings } from "@/lib/types";
import { addAdmin, removeAdmin, saveSettings } from "../actions";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { supabase, email } = await requireAdmin();
  const { saved, error } = await searchParams;
  const [settings, admins] = await Promise.all([
    supabase.from("settings").select("*").eq("id", 1).single(),
    supabase.from("admins").select("email").order("email"),
  ]);
  const s = settings.data as Settings | null;

  return (
    <Page chapter="07">
      <AdminNav email={email} />
      <h1>Settings</h1>
      {saved && <p className="notice" role="status">Saved.</p>}
      {error && <p className="notice" role="alert">That change could not be saved.</p>}
      {s ? (
        <form action={saveSettings} className="form">
          <label className="field">
            <span><input type="checkbox" name="registration_open" defaultChecked={s.registration_open} />Registration open</span>
          </label>
          <label className="field">Student stall fee (Rs)
            <input name="student_fee" type="number" min={0} step={1} defaultValue={s.student_fee ?? ""} />
            <small>Leave empty to show TBA.</small>
          </label>
          <label className="field">External stall fee (Rs)
            <input name="external_fee" type="number" min={0} step={1} defaultValue={s.external_fee ?? ""} />
          </label>
          <label className="field">Bank name
            <input name="bank_name" maxLength={80} defaultValue={s.bank_name} />
          </label>
          <label className="field">Account title
            <input name="account_title" maxLength={120} defaultValue={s.account_title} />
          </label>
          <label className="field">Account number / IBAN
            <input name="account_number" maxLength={40} defaultValue={s.account_number} />
          </label>
          <label className="field">Payment note
            <textarea name="payment_note" maxLength={500} defaultValue={s.payment_note} />
          </label>
          <h2>Sportron links</h2>
          {(
            [
              ["sportron_teams_url", "Teams page", s.sportron_teams_url],
              ["sportron_schedule_url", "Fixtures and schedule page", s.sportron_schedule_url],
              ["sportron_results_url", "Results page", s.sportron_results_url],
            ] as const
          ).map(([name, label, value]) => (
            <label className="field" key={name}>{label}
              <input name={name} type="url" defaultValue={value} placeholder="https://sportron.app/..." />
              <small>Leave empty to link to sportron.app.</small>
            </label>
          ))}
          <button className="button">Save settings</button>
        </form>
      ) : (
        <p className="notice" role="alert">Could not load settings.</p>
      )}

      <section className="panel">
        <h2>Organizers</h2>
        <p className="muted">These Google accounts can review applications and change settings.</p>
        {admins.data?.map((a) => (
          <form action={removeAdmin} className="actions" key={a.email}>
            <input type="hidden" name="email" value={a.email} />
            <span>{a.email}</span>
            {a.email !== email.toLowerCase() && (
              <button className="button button-small button-ghost">Remove</button>
            )}
          </form>
        ))}
        <form action={addAdmin} className="form">
          <label className="field">Add organizer email
            <input name="email" type="email" required />
          </label>
          <button className="button button-small">Add organizer</button>
        </form>
      </section>
    </Page>
  );
}
