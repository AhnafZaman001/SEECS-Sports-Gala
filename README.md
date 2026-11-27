# SEECS Sports Gala website

Next.js on Vercel, with Supabase for data, admin sign-in and private payment proofs.
Tournament management (teams, fixtures, results) lives on [Sportron](https://sportron.app).

## Run locally

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in the project URL and publishable key.
3. `npm run dev`, then open http://localhost:3000

## Set up a fresh Supabase project

1. Run each file in `supabase/migrations/` in the SQL editor, in order (once each).
2. Add the first organizer: `insert into public.admins (email) values ('name@example.com');`
   (lowercase). Later organizers are added from `/admin/settings`.
3. Authentication > Sign In / Providers: enable **Google** with an OAuth client from Google Cloud.
   The client's authorized redirect URI is `https://<project-ref>.supabase.co/auth/v1/callback`.
4. Authentication > URL Configuration: set the site URL, and add
   `<site>/auth/callback` and `http://localhost:3000/auth/callback` as redirect URLs.

## Deploy

Import the repository into Vercel and set the variables from `.env.example`. `CLOUDINARY_URL` is a
secret used for photo and video uploads. Pushes to `main` deploy to production.
`vercel.json` runs server code in Mumbai, next to the database.

## For organizers

- `/admin` — review applications and open payment proofs.
- `/admin/content/...` — batch reps, media, pre-gala posts and sponsors.
- `/admin/settings` — fees, bank details, open/close registration, Sportron links, organizers.
  Registration forms stay closed until the fee and account number are filled in.

## Handover notes

- **Supabase free projects pause after about a week without activity.** Before each gala, open the
  Supabase dashboard and restore the project (or move to a paid plan).
- Add the next team as organizers before the current team graduates, and transfer the Supabase,
  Vercel, Google Cloud and GitHub accounts.
- Free file storage is 1 GB. Delete old payment proofs after each gala.
- Application data includes phone numbers and CNICs. Delete it once it is no longer needed.
- The public can upload files into the private proofs bucket (that is how applicants send proof).
  If it is abused, close registration and clear unlinked files.
