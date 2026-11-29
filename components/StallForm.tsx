"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase-browser";
import { formatFee } from "@/lib/settings";
import { CATEGORIES, TEAM_SIZES, type StallType } from "@/lib/types";

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};
const MAX_BYTES = 5 * 1024 * 1024;

export type Payment = {
  studentFee: number | null;
  externalFee: number | null;
  bankName: string;
  accountTitle: string;
  accountNumber: string;
  note: string;
};

const TYPES: { value: StallType; label: string; hint: string }[] = [
  { value: "student", label: "Student stall", hint: "Run by SEECS students. You need your CMS ID and batch." },
  { value: "external", label: "External stall", hint: "Vendors and businesses from outside. You need your CNIC." },
];

// One form for both stall types: the type is the first question, and the payment details
// and identity fields follow it.
export default function StallForm({ payment, initialType }: { payment: Payment; initialType?: StallType }) {
  const [type, setType] = useState<StallType | null>(initialType ?? null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [code, setCode] = useState("");
  // Reuse an uploaded file if only the second step failed.
  const [uploaded, setUploaded] = useState<{ file: File; path: string } | null>(null);

  const feeFor = (t: StallType) => (t === "student" ? payment.studentFee : payment.externalFee);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!type) return setError("Choose a stall type first.");
    setError("");
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    const file = data.get("proof") as File;
    const extension = EXTENSIONS[file.type];
    if (!extension) return setError("Payment proof must be a JPG, PNG, WEBP or PDF file.");
    if (file.size > MAX_BYTES) return setError("Payment proof must be 5 MB or smaller.");

    setBusy(true);
    try {
      const supabase = createClient();
      let path = uploaded?.file === file ? uploaded.path : "";
      if (!path) {
        path = `${crypto.randomUUID()}.${extension}`;
        const upload = await supabase.storage.from("payment-proofs").upload(path, file, { contentType: file.type });
        if (upload.error) throw new Error("Could not upload the payment proof. Please try again.");
        setUploaded({ file, path });
      }
      const result = await supabase.rpc("submit_stall_application", {
        p_stall_type: type,
        p_stall_name: text("stall_name"),
        p_owner_name: text("owner_name"),
        p_phone: text("phone"),
        p_email: text("email"),
        p_category: text("category"),
        p_description: text("description"),
        p_proof_path: path,
        p_cms_id: text("cms_id") || null,
        p_batch: text("batch") || null,
        p_cnic: text("cnic") || null,
        p_team_size: Number(text("team_size")) || 1,
      });
      if (result.error) {
        // P0001 is a message raised on purpose by the database function.
        throw new Error(
          result.error.code === "P0001" ? result.error.message : "Please check your details and try again.",
        );
      }
      setCode(result.data as string);
      window.scrollTo({ top: 0 });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (code) {
    return (
      <section className="panel" role="status">
        <h2>Application received</h2>
        <p>Save this reference code. You need it to check whether your stall is approved.</p>
        <p className="code">{code}</p>
        <Link href={`/stalls/status?code=${code}`} className="button">Check status</Link>
      </section>
    );
  }

  const fee = type ? feeFor(type) : null;

  return (
    <form className="form" onSubmit={submit}>
      <fieldset className="step">
        <legend>1. Type of stall</legend>
        <div className="choices">
          {TYPES.map((t) => {
            const open = feeFor(t.value) !== null;
            return (
              <label key={t.value} className={`choice${open ? "" : " is-off"}`}>
                <input
                  type="radio"
                  name="stall_type"
                  value={t.value}
                  required
                  disabled={!open}
                  checked={type === t.value}
                  onChange={() => { setType(t.value); setError(""); }}
                />
                <span className="choice-title">{t.label}</span>
                <span className="choice-fee">{open ? formatFee(feeFor(t.value)) : "Not open yet"}</span>
                <span className="choice-hint">{t.hint}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {type && (
        <>
          <fieldset className="step">
            <legend>2. Pay by bank transfer</legend>
            <dl className="details pay">
              <dt>Fee</dt><dd className="pay-fee">{formatFee(fee)}</dd>
              <dt>Bank</dt><dd>{payment.bankName || "TBA"}</dd>
              <dt>Account title</dt><dd>{payment.accountTitle || "TBA"}</dd>
              <dt>Account / IBAN</dt><dd>{payment.accountNumber}</dd>
            </dl>
            {payment.note && <p className="muted">{payment.note}</p>}
          </fieldset>

          <fieldset className="step">
            <legend>3. Your stall</legend>
            <label className="field">Stall name
              <input name="stall_name" required minLength={2} maxLength={80} />
            </label>
            <div className="field-row">
              <label className="field">Category
                <select name="category" required defaultValue="">
                  <option value="" disabled>Choose a category</option>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </label>
              <label className="field">Team size
                <select name="team_size" required defaultValue="">
                  <option value="" disabled>People running it</option>
                  {TEAM_SIZES.map((n) => <option key={n} value={n}>{n} {n === 1 ? "person" : "people"}</option>)}
                </select>
              </label>
            </div>
            <label className="field">What will you sell?
              <textarea name="description" required minLength={5} maxLength={600} placeholder="e.g. Fries, loaded nachos and cold drinks" />
            </label>
          </fieldset>

          <fieldset className="step">
            <legend>4. Your details</legend>
            <label className="field">Owner name
              <input name="owner_name" required minLength={2} maxLength={80} autoComplete="name" />
            </label>
            <div className="field-row">
              <label className="field">Phone
                <input name="phone" type="tel" required pattern="\+?[0-9 \-]{10,16}" placeholder="0300 1234567" autoComplete="tel" />
                <small>Only organizers see this.</small>
              </label>
              <label className="field">Email
                <input name="email" type="email" required maxLength={120} autoComplete="email" />
              </label>
            </div>
            {type === "student" ? (
              <div className="field-row" key="student">
                <label className="field">CMS ID
                  <input name="cms_id" required minLength={3} maxLength={20} inputMode="numeric" />
                </label>
                <label className="field">Batch
                  <input name="batch" required minLength={2} maxLength={30} placeholder="BSCS-14" />
                </label>
              </div>
            ) : (
              <label className="field" key="external">CNIC number
                <input name="cnic" required pattern="[0-9]{5}-?[0-9]{7}-?[0-9]" placeholder="12345-1234567-1" />
                <small>Used for gate entry. Only organizers see this.</small>
              </label>
            )}
          </fieldset>

          <fieldset className="step">
            <legend>5. Payment proof</legend>
            <label className="field">Screenshot or bank receipt
              <input name="proof" type="file" required accept={Object.keys(EXTENSIONS).join(",")} />
              <small>JPG, PNG, WEBP or PDF, up to 5 MB.</small>
            </label>
          </fieldset>
        </>
      )}

      {error && <p className="notice" role="alert">{error}</p>}
      {type && <button className="button" disabled={busy}>{busy ? "Sending…" : "Submit application"}</button>}
    </form>
  );
}
