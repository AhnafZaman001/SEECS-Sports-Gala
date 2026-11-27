import "server-only";
import { createHash } from "node:crypto";

export const UPLOAD_FOLDER = "seecs-sports-gala";

// CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name> (server only, never NEXT_PUBLIC).
export function cloudinaryConfig() {
  const match = process.env.CLOUDINARY_URL?.trim().match(/^cloudinary:\/\/([^:]+):([^@]+)@([\w-]+)$/);
  return match ? { apiKey: match[1], apiSecret: match[2], cloudName: match[3] } : null;
}

export function sign(params: Record<string, string>, secret: string) {
  const payload = Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&");
  return createHash("sha1").update(payload + secret).digest("hex");
}

export async function destroyAsset(publicId: string, kind: "image" | "video" = "image") {
  const config = cloudinaryConfig();
  if (!config || !publicId) return;
  const params = { invalidate: "true", public_id: publicId, timestamp: String(Math.floor(Date.now() / 1000)) };
  const body = new URLSearchParams({ ...params, api_key: config.apiKey, signature: sign(params, config.apiSecret) });
  const response = await fetch(`https://api.cloudinary.com/v1_1/${config.cloudName}/${kind}/destroy`, {
    method: "POST",
    body,
  });
  if (!response.ok) console.error("Cloudinary delete failed:", response.status);
}
