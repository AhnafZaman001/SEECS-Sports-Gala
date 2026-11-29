import type { Metadata } from "next";
import Link from "next/link";
import Masthead from "@/components/Masthead";
import Page from "@/components/Page";
import StallForm from "@/components/StallForm";
import { getSettings } from "@/lib/settings";
import type { StallType } from "@/lib/types";

export const metadata: Metadata = { title: "Register your stall" };
export const dynamic = "force-dynamic";

// The stall form lives right here. ?type=student or ?type=external preselects the stall type
// (the old /stalls/student and /stalls/external links redirect here).
export default async function Stalls({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const [settings, { type }] = await Promise.all([getSettings(), searchParams]);
  const initialType: StallType | undefined = type === "student" || type === "external" ? type : undefined;
  const anyFee = settings?.student_fee != null || settings?.external_fee != null;
  const payable = Boolean(settings?.account_number) && anyFee;

  return (
    <Page bare>
      <Masthead kicker="Stalls wanted" title="Register your stall here" lede="Pick your stall type, pay by bank transfer, then send your details and the payment proof." />
      <section className="section">
        {!settings ? (
          <p className="notice">Registration is temporarily unavailable. Please try again shortly.</p>
        ) : !settings.registration_open ? (
          <p className="notice">Stall registration is closed.</p>
        ) : !payable ? (
          <p className="notice">
            The fee and bank details have not been announced yet. Registration opens as soon as they are.
          </p>
        ) : (
          <StallForm
            initialType={initialType}
            payment={{
              studentFee: settings.student_fee,
              externalFee: settings.external_fee,
              bankName: settings.bank_name,
              accountTitle: settings.account_title,
              accountNumber: settings.account_number,
              note: settings.payment_note,
            }}
          />
        )}
        <p><Link href="/stalls/status" className="button button-ghost">Check your application status</Link></p>
      </section>
    </Page>
  );
}
