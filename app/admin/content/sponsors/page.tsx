/* eslint-disable @next/next/no-img-element */
import AdminContent, { DeleteButton, type Flash } from "@/components/AdminContent";
import Uploader from "@/components/Uploader";
import { requireAdmin } from "@/lib/admin";
import type { Sponsor } from "@/lib/content";
import { sized } from "@/lib/images";
import { deleteWithPhoto, saveSponsor } from "../actions";

function SponsorForm({ sponsor }: { sponsor?: Sponsor }) {
  return (
    <form action={saveSponsor} className="form">
      <input type="hidden" name="id" value={sponsor?.id ?? ""} />
      <label className="field">Sponsor name
        <input name="name" required minLength={2} maxLength={80} defaultValue={sponsor?.name} />
      </label>
      <label className="field">Tier
        <input name="tier" maxLength={40} defaultValue={sponsor?.tier} placeholder="Title sponsor" />
      </label>
      <label className="field">Website
        <input name="website" type="url" pattern="https://.*" defaultValue={sponsor?.website} placeholder="https://" />
      </label>
      <Uploader label={sponsor?.logo_url ? "Replace logo" : "Logo"} />
      <label className="field">Display order
        <input name="sort_order" type="number" step={1} defaultValue={sponsor?.sort_order ?? 0} />
      </label>
      <button className="button button-small">{sponsor ? "Save changes" : "Add sponsor"}</button>
    </form>
  );
}

export default async function AdminSponsors({ searchParams }: { searchParams: Flash }) {
  const { supabase, email } = await requireAdmin();
  const { data } = await supabase.from("sponsors").select("*").order("sort_order").order("name");
  return (
    <AdminContent title="Sponsors" email={email} flash={searchParams}>
      <section className="panel"><h2>Add</h2><SponsorForm /></section>
      {(data as Sponsor[] | null)?.map((s) => (
        <section className="panel" key={s.id}>
          <h3>{s.name}</h3>
          {s.logo_url && <img className="thumb" src={sized(s.logo_url, 240)} alt="" />}
          <details><summary>Edit</summary><SponsorForm sponsor={s} /></details>
          <DeleteButton action={deleteWithPhoto} id={s.id} table="sponsors" />
        </section>
      ))}
    </AdminContent>
  );
}
