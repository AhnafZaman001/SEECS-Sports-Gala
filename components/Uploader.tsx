"use client";

import { useState } from "react";
import { getUploadSignature } from "@/app/admin/content/actions";

type Asset = { url: string; publicId: string; kind: string };

// Uploads to Cloudinary, then passes the result to the surrounding form in hidden fields.
export default function Uploader({
  label, video = false, required = false,
}: {
  label: string;
  video?: boolean;
  required?: boolean;
}) {
  const [asset, setAsset] = useState<Asset | null>(null);
  const [status, setStatus] = useState("");

  async function upload(input: HTMLInputElement) {
    const file = input.files?.[0];
    setAsset(null);
    input.setCustomValidity("");
    if (!file) return setStatus("");
    const limit = file.type.startsWith("video/") ? 100 : 10;
    if (file.size > limit * 1024 * 1024) {
      input.setCustomValidity("File too large");
      return setStatus(`This file is over ${limit} MB.`);
    }
    input.setCustomValidity("Upload in progress");
    setStatus("Uploading…");
    try {
      const permit = await getUploadSignature();
      if (!permit) {
        setStatus("Cloudinary is not set up yet. Add CLOUDINARY_URL in Vercel and redeploy.");
        return;
      }
      const body = new FormData();
      Object.entries(permit.fields).forEach(([k, v]) => body.append(k, v));
      body.append("file", file);
      const response = await fetch(permit.url, { method: "POST", body });
      const json = await response.json();
      if (!response.ok) throw new Error(json?.error?.message);
      setAsset({ url: json.secure_url, publicId: json.public_id, kind: json.resource_type });
      input.setCustomValidity("");
      setStatus("Uploaded. Press save to publish it.");
    } catch {
      setStatus("Upload failed. Choose the file again.");
    }
  }

  return (
    <label className="field">{label}
      <input
        type="file"
        required={required}
        accept={video ? "image/jpeg,image/png,image/webp,video/*" : "image/jpeg,image/png,image/webp"}
        onChange={(e) => upload(e.currentTarget)}
      />
      {status && <small role="status">{status}</small>}
      {asset && (
        <>
          <input type="hidden" name="asset_url" value={asset.url} />
          <input type="hidden" name="asset_public_id" value={asset.publicId} />
          <input type="hidden" name="asset_kind" value={asset.kind} />
        </>
      )}
    </label>
  );
}
