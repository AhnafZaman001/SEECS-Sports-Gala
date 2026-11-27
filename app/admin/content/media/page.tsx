/* eslint-disable @next/next/no-img-element */
import AdminContent, { DeleteButton, type Flash } from "@/components/AdminContent";
import Uploader from "@/components/Uploader";
import { requireAdmin } from "@/lib/admin";
import type { Media } from "@/lib/content";
import { sized, videoPoster } from "@/lib/images";
import { addMedia, deleteMedia } from "../actions";

export default async function AdminMedia({ searchParams }: { searchParams: Flash }) {
  const { supabase, email } = await requireAdmin();
  const { data } = await supabase.from("media_items").select("*").order("created_at", { ascending: false });
  return (
    <AdminContent title="Media" email={email} flash={searchParams}>
      <section className="panel">
        <h2>Add</h2>
        <form action={addMedia} className="form">
          <label className="field">Section
            <select name="section" defaultValue="gala">
              <option value="gala">Gala media</option>
              <option value="pregala">Pre-gala</option>
            </select>
          </label>
          <Uploader label="Photo or video" video required />
          <small className="muted">Photos up to 10 MB, videos up to 100 MB. Photos are shown in black and white.</small>
          <label className="field">Caption
            <input name="caption" maxLength={200} />
          </label>
          <button className="button button-small">Publish</button>
        </form>
      </section>
      <div className="cards">
        {(data as Media[] | null)?.map((m) => (
          <section className="panel" key={m.id}>
            <img className="thumb" src={m.kind === "video" ? videoPoster(m.url) : sized(m.url, 240)} alt="" />
            <p>{m.caption || "No caption"}</p>
            <p className="muted">{m.section === "gala" ? "Gala" : "Pre-gala"} · {m.kind}</p>
            <DeleteButton action={deleteMedia} id={m.id} />
          </section>
        ))}
      </div>
    </AdminContent>
  );
}
