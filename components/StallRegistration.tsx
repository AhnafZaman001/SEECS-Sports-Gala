import Page from "./Page";
import StallForm from "./StallForm";
import { feeFor, formatFee, getSettings } from "@/lib/settings";
import type { StallType } from "@/lib/types";

export default async function StallRegistration({ type }: { type: StallType }) {
  const settings = await getSettings();
  const fee = feeFor(settings, type);
  const payable = Boolean(settings?.account_number) && fee !== null;

  return (
    <Page chapter="06">
      <h1>{type} stall</h1>

      <section className="panel panel-light">
        <h2>1. Pay by bank transfer</h2>
        <dl className="details">
          <dt>Fee</dt><dd>{formatFee(fee)}</dd>
          <dt>Bank</dt><dd>{settings?.bank_name || "TBA"}</dd>
          <dt>Account title</dt><dd>{settings?.account_title || "TBA"}</dd>
          <dt>Account / IBAN</dt><dd>{settings?.account_number || "TBA"}</dd>
        </dl>
        {settings?.payment_note && <p className="muted">{settings.payment_note}</p>}
      </section>

      <h2>2. Send your details and proof</h2>
      {!settings ? (
        <p className="notice">Registration is temporarily unavailable. Please try again shortly.</p>
      ) : !settings.registration_open ? (
        <p className="notice">Stall registration is closed.</p>
      ) : !payable ? (
        <p className="notice">
          The fee and bank details have not been announced yet. Registration opens as soon as they are.
        </p>
      ) : (
        <StallForm type={type} />
      )}
    </Page>
  );
}
