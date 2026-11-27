import Link from "next/link";
import AdminContent, { DeleteButton, type Flash } from "@/components/AdminContent";
import { requireAdmin } from "@/lib/admin";
import type { Post } from "@/lib/content";
import { deletePost, savePost } from "../actions";

function PostForm({ post }: { post?: Post }) {
  return (
    <form action={savePost} className="form">
      <input type="hidden" name="id" value={post?.id ?? ""} />
      <label className="field">Title
        <input name="title" required minLength={2} maxLength={120} defaultValue={post?.title} />
      </label>
      <label className="field">Event date (optional)
        <input name="event_date" type="date" defaultValue={post?.event_date ?? ""} />
      </label>
      <label className="field">Details
        <textarea name="body" required minLength={2} maxLength={3000} defaultValue={post?.body} />
      </label>
      <button className="button button-small">{post ? "Save changes" : "Publish post"}</button>
    </form>
  );
}

export default async function AdminPreGala({ searchParams }: { searchParams: Flash }) {
  const { supabase, email } = await requireAdmin();
  const { data } = await supabase.from("pregala_posts").select("*").order("created_at", { ascending: false });
  return (
    <AdminContent title="Pre-gala" email={email} flash={searchParams}>
      <p>Add pre-gala photos and videos from <Link href="/admin/content/media">Media</Link>.</p>
      <section className="panel"><h2>New post</h2><PostForm /></section>
      {(data as Post[] | null)?.map((p) => (
        <section className="panel" key={p.id}>
          <h3>{p.title}</h3>
          <details><summary>Edit</summary><PostForm post={p} /></details>
          <DeleteButton action={deletePost} id={p.id} />
        </section>
      ))}
    </AdminContent>
  );
}
