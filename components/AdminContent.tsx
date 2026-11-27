import AdminNav from "./AdminNav";
import Page from "./Page";

export type Flash = Promise<{ saved?: string; error?: string }>;

export default async function AdminContent({
  title, email, flash, children,
}: {
  title: string;
  email: string;
  flash: Flash;
  children: React.ReactNode;
}) {
  const { saved, error } = await flash;
  return (
    <Page chapter="07">
      <AdminNav email={email} />
      <h1>{title}</h1>
      {saved && <p className="notice" role="status">Saved.</p>}
      {error && <p className="notice" role="alert">That change could not be saved. Check the fields and try again.</p>}
      {children}
    </Page>
  );
}

// Two-step delete without any script.
export function DeleteButton({
  action, id, table,
}: {
  action: (form: FormData) => Promise<void>;
  id: string;
  table?: string;
}) {
  return (
    <details>
      <summary>Delete</summary>
      <form action={action}>
        <input type="hidden" name="id" value={id} />
        {table && <input type="hidden" name="table" value={table} />}
        <button className="button button-small">Yes, delete permanently</button>
      </form>
    </details>
  );
}
