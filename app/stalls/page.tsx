import type { Metadata } from "next";
import Link from "next/link";
import Page from "@/components/Page";
import { feeFor, formatFee, getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Register your stall" };
export const dynamic = "force-dynamic";

export default async function Stalls() {
  const settings = await getSettings();
  return (
    <Page chapter="06">
      <h1>Register your stall here</h1>
      {settings && !settings.registration_open && <p className="notice">Stall registration is closed.</p>}
      <div className="cards">
        {(["student", "external"] as const).map((type) => (
          <section className="panel" key={type}>
            <h2>{type} stall</h2>
            <p className="muted">
              {type === "student"
                ? "For students running a stall. You will need your CMS ID and batch."
                : "For vendors and businesses from outside. You will need your CNIC number."}
            </p>
            <p className="fee">{formatFee(feeFor(settings, type))}</p>
            <Link href={`/stalls/${type}`} className="button">Register</Link>
          </section>
        ))}
      </div>
      <p><Link href="/stalls/status" className="button button-ghost">Check your application status</Link></p>
    </Page>
  );
}
