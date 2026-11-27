import Link from "next/link";
import { signOut } from "@/app/admin/actions";

export default function AdminNav({ email }: { email: string }) {
  return (
    <nav className="actions" aria-label="Organizer">
      <Link href="/admin" className="button button-ghost button-small">Applications</Link>
      <Link href="/admin/settings" className="button button-ghost button-small">Settings</Link>
      <form action={signOut}><button className="button button-ghost button-small">Sign out</button></form>
      <span className="muted">{email}</span>
    </nav>
  );
}
