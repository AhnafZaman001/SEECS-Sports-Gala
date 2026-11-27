import Link from "next/link";
import { signOut } from "@/app/admin/actions";

const LINKS = [
  ["/admin", "Applications"],
  ["/admin/content/reps", "Reps"],
  ["/admin/content/media", "Media"],
  ["/admin/content/pre-gala", "Pre-gala"],
  ["/admin/content/sponsors", "Sponsors"],
  ["/admin/settings", "Settings"],
] as const;

export default function AdminNav({ email }: { email: string }) {
  return (
    <nav className="actions" aria-label="Organizer">
      {LINKS.map(([href, label]) => (
        <Link key={href} href={href} className="button button-ghost button-small">{label}</Link>
      ))}
      <form action={signOut}><button className="button button-ghost button-small">Sign out</button></form>
      <span className="muted">{email}</span>
    </nav>
  );
}
