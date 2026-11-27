import Page from "@/components/Page";
import GoogleSignIn from "@/components/GoogleSignIn";
import { signOut } from "../actions";

export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ denied?: string; error?: string }>;
}) {
  const { denied, error } = await searchParams;
  return (
    <Page chapter="07">
      <h1>Organizers</h1>
      {error && <p className="notice" role="alert">Sign-in failed. Please try again.</p>}
      {denied ? (
        <>
          <p className="notice" role="alert">
            This Google account is not an organizer. Ask an existing organizer to add your email.
          </p>
          <form action={signOut}><button className="button">Sign out</button></form>
        </>
      ) : (
        <GoogleSignIn />
      )}
    </Page>
  );
}
