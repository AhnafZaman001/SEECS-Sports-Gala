/* eslint-disable @next/next/no-img-element */
import AdminContent, { DeleteButton, type Flash } from "@/components/AdminContent";
import Uploader from "@/components/Uploader";
import { requireAdmin } from "@/lib/admin";
import type { Rep } from "@/lib/content";
import { sized } from "@/lib/images";
import { deleteWithPhoto, saveRep } from "../actions";

function RepForm({ rep }: { rep?: Rep }) {
  return (
    <form action={saveRep} className="form">
      <input type="hidden" name="id" value={rep?.id ?? ""} />
      <label className="field">Name
        <input name="name" required minLength={2} maxLength={80} defaultValue={rep?.name} />
      </label>
      <label className="field">Batch
        <input name="batch" required minLength={2} maxLength={40} defaultValue={rep?.batch} />
      </label>
      <label className="field">Email
        <input name="email" type="email" required maxLength={120} defaultValue={rep?.email} />
        <small>Shown publicly. Phone numbers are never collected here.</small>
      </label>
      <Uploader label={rep?.photo_url ? "Replace photo" : "Photo"} />
      <label className="field">Display order
        <input name="sort_order" type="number" step={1} defaultValue={rep?.sort_order ?? 0} />
      </label>
      <button className="button button-small">{rep ? "Save changes" : "Add representative"}</button>
    </form>
  );
}

export default async function AdminReps({ searchParams }: { searchParams: Flash }) {
  const { supabase, email } = await requireAdmin();
  const { data } = await supabase.from("batch_reps").select("*").order("sort_order").order("batch");
  return (
    <AdminContent title="Batch reps" email={email} flash={searchParams}>
      <section className="panel"><h2>Add</h2><RepForm /></section>
      {(data as Rep[] | null)?.map((r) => (
        <section className="panel" key={r.id}>
          <h3>{r.name} · {r.batch}</h3>
          {r.photo_url && <img className="photo thumb" src={sized(r.photo_url, 240)} alt="" />}
          <details><summary>Edit</summary><RepForm rep={r} /></details>
          <DeleteButton action={deleteWithPhoto} id={r.id} table="batch_reps" />
        </section>
      ))}
    </AdminContent>
  );
}
