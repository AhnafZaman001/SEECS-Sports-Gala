import type { Metadata } from "next";
import Link from "next/link";
import Masthead from "@/components/Masthead";
import Page from "@/components/Page";
import TiltCard from "@/components/TiltCard";
import { feeFor, formatFee, getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Register your stall" };
export const dynamic = "force-dynamic";

export default async function Stalls() {
  const settings = await getSettings();
  return (
    <Page bare>
      <Masthead kicker="Stalls wanted" title="Register your stall here" number="06">
        {settings && !settings.registration_open && <p className="notice">Stall registration is closed.</p>}
      </Masthead>
      <section className="section">
        <div className="take">
          {(["student", "external"] as const).map((type) => (
            <TiltCard className={`take-card ${type === "student" ? "take-card-blaze" : "take-card-chalk"}`} key={type}>
              <p className="kicker">{type === "student" ? "Students" : "Vendors"}</p>
              <h2>{type} stall</h2>
              <p>
                {type === "student"
                  ? "For students running a stall. You will need your CMS ID and batch."
                  : "For vendors and businesses from outside. You will need your CNIC number."}
              </p>
              <p className="take-fee">{formatFee(feeFor(settings, type))}</p>
              <Link href={`/stalls/${type}`} className="button button-dark">Register</Link>
            </TiltCard>
          ))}
        </div>
        <p><Link href="/stalls/status" className="button button-ghost">Check your application status</Link></p>
      </section>
    </Page>
  );
}
