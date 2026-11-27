"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase-browser";
import { CATEGORIES, type StallType } from "@/lib/types";

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};
const MAX_BYTES = 5 * 1024 * 1024;

export default function StallForm({ type }: { type: StallType }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [code, setCode] = useState("");
  // Reuse an uploaded file if only the second step failed.
  const [uploaded, setUploaded] = useState<{ file: File; path: string } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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

  return (
    <form className="form" onSubmit={submit}>
      <label className="field">Stall name
        <input name="stall_name" required minLength={2} maxLength={80} />
      </label>
      <label className="field">Owner name
        <input name="owner_name" required minLength={2} maxLength={80} autoComplete="name" />
      </label>
      <label className="field">Phone
        <input name="phone" type="tel" required pattern="\+?[0-9 \-]{10,16}" placeholder="0300 1234567" autoComplete="tel" />
        <small>Only organizers see this.</small>
      </label>
      <label className="field">Email
        <input name="email" type="email" required maxLength={120} autoComplete="email" />
      </label>
      {type === "student" ? (
        <>
          <label className="field">CMS ID
            <input name="cms_id" required minLength={3} maxLength={20} inputMode="numeric" />
          </label>
          <label className="field">Batch
            <input name="batch" required minLength={2} maxLength={30} placeholder="BSCS-14" />
          </label>
        </>
      ) : (
        <label className="field">CNIC number
          <input name="cnic" required pattern="[0-9]{5}-?[0-9]{7}-?[0-9]" placeholder="12345-1234567-1" />
          <small>Used for gate entry. Only organizers see this.</small>
        </label>
      )}
      <label className="field">What will you sell?
        <select name="category" required defaultValue="">
          <option value="" disabled>Choose a category</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label className="field">Short description
        <textarea name="description" required minLength={5} maxLength={600} />
      </label>
      <label className="field">Payment proof
        <input name="proof" type="file" required accept={Object.keys(EXTENSIONS).join(",")} />
        <small>Screenshot or bank receipt. JPG, PNG, WEBP or PDF, up to 5 MB.</small>
      </label>
      {error && <p className="notice" role="alert">{error}</p>}
      <button className="button" disabled={busy}>{busy ? "Sending…" : "Submit application"}</button>
    </form>
  );
}
