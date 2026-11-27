"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { cloudinaryConfig, destroyAsset, sign, UPLOAD_FOLDER } from "@/lib/cloudinary";

const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
const order = (form: FormData) => {
  const n = Number(text(form, "sort_order") || 0);
  return Number.isInteger(n) && Math.abs(n) < 100_000 ? n : 0;
};

// Signed, short-lived permission for the browser to upload straight to Cloudinary.
export async function getUploadSignature() {
  await requireAdmin();
  const config = cloudinaryConfig();
  if (!config) return null;
  const params = {
    allowed_formats: "jpg,jpeg,png,webp,mp4,mov,webm",
    folder: UPLOAD_FOLDER,
    timestamp: String(Math.floor(Date.now() / 1000)),
  };
  return {
    url: `https://api.cloudinary.com/v1_1/${config.cloudName}/auto/upload`,
    fields: { ...params, api_key: config.apiKey, signature: sign(params, config.apiSecret) },
  };
}

// An uploaded file is accepted only from this project's own Cloudinary account.
function asset(form: FormData) {
  const url = text(form, "asset_url");
  const publicId = text(form, "asset_public_id");
  const config = cloudinaryConfig();
  if (!url || !publicId || !config) return null;
  if (!url.startsWith(`https://res.cloudinary.com/${config.cloudName}/`)) return null;
  return { url, publicId, kind: text(form, "asset_kind") === "video" ? ("video" as const) : ("image" as const) };
}

function done(page: string, error?: { message: string } | null): never {
  if (error) console.error("Content change failed:", error.message);
  revalidatePath(`/admin/content/${page}`);
  redirect(`/admin/content/${page}?${error ? "error=1" : "saved=1"}`);
}

type Table = "batch_reps" | "sponsors";
const PHOTO = {
  batch_reps: { page: "reps", url: "photo_url", id: "photo_public_id" },
  sponsors: { page: "sponsors", url: "logo_url", id: "logo_public_id" },
} as const;

// Insert or update a rep or sponsor, replacing its picture if a new one was uploaded.
async function saveWithPhoto(table: Table, form: FormData, values: Record<string, unknown>) {
  const { supabase } = await requireAdmin();
  const { page, url, id: idColumn } = PHOTO[table];
  const id = text(form, "id");
  const upload = asset(form);
  if (upload?.kind === "video") done(page, { message: "A picture is required" });

  let previous = "";
  if (id && upload) {
    const { data } = await supabase.from(table).select("*").eq("id", id).single();
    previous = (data as Record<string, string> | null)?.[idColumn] ?? "";
  }
  const row = { ...values, ...(upload ? { [url]: upload.url, [idColumn]: upload.publicId } : {}) };
  const { error } = id
    ? await supabase.from(table).update(row).eq("id", id)
    : await supabase.from(table).insert(row);
  if (!error && previous) await destroyAsset(previous);
  done(page, error);
}

export async function saveRep(form: FormData) {
  await saveWithPhoto("batch_reps", form, {
    name: text(form, "name"),
    batch: text(form, "batch"),
    email: text(form, "email").toLowerCase(),
    sort_order: order(form),
  });
}

export async function saveSponsor(form: FormData) {
  await saveWithPhoto("sponsors", form, {
    name: text(form, "name"),
    tier: text(form, "tier"),
    website: text(form, "website"),
    sort_order: order(form),
  });
}

export async function deleteWithPhoto(form: FormData) {
  const { supabase } = await requireAdmin();
  const table: Table = text(form, "table") === "sponsors" ? "sponsors" : "batch_reps";
  const { page, id: idColumn } = PHOTO[table];
  const { data, error } = await supabase.from(table).delete().eq("id", text(form, "id")).select("*");
  const publicId = (data as Record<string, string>[] | null)?.[0]?.[idColumn];
  if (publicId) await destroyAsset(publicId);
  done(page, error);
}

export async function addMedia(form: FormData) {
  const { supabase } = await requireAdmin();
  const upload = asset(form);
  if (!upload) done("media", { message: "No file uploaded" });
  const { error } = await supabase.from("media_items").insert({
    section: text(form, "section") === "pregala" ? "pregala" : "gala",
    kind: upload.kind,
    url: upload.url,
    public_id: upload.publicId,
    caption: text(form, "caption"),
  });
  done("media", error);
}

export async function deleteMedia(form: FormData) {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("media_items").delete().eq("id", text(form, "id")).select("*");
  const item = data?.[0];
  if (item) await destroyAsset(item.public_id, item.kind);
  done("media", error);
}

export async function savePost(form: FormData) {
  const { supabase } = await requireAdmin();
  const id = text(form, "id");
  const row = {
    title: text(form, "title"),
    body: text(form, "body"),
    event_date: text(form, "event_date") || null,
  };
  const { error } = id
    ? await supabase.from("pregala_posts").update(row).eq("id", id)
    : await supabase.from("pregala_posts").insert(row);
  done("pre-gala", error);
}

export async function deletePost(form: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("pregala_posts").delete().eq("id", text(form, "id"));
  done("pre-gala", error);
}
