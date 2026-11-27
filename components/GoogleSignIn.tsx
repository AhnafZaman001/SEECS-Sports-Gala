"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase-browser";

export default function GoogleSignIn() {
  const [error, setError] = useState("");
  async function signIn() {
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: { prompt: "select_account" },
      },
    });
    if (error) setError("Could not start Google sign-in.");
  }
  return (
    <>
      <button className="button" onClick={signIn}>Sign in with Google</button>
      {error && <p className="notice" role="alert">{error}</p>}
    </>
  );
}
