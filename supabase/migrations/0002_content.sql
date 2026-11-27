-- Public site content: batch representatives, media, sponsors, pre-gala posts, Sportron links.

alter table public.settings
  add column sportron_teams_url text not null default '',
  add column sportron_schedule_url text not null default '',
  add column sportron_results_url text not null default '',
  add constraint sportron_links check (
    (sportron_teams_url = '' or sportron_teams_url ~ '^https://([a-z0-9-]+\.)?sportron\.app([/?#].*)?$')
    and (sportron_schedule_url = '' or sportron_schedule_url ~ '^https://([a-z0-9-]+\.)?sportron\.app([/?#].*)?$')
    and (sportron_results_url = '' or sportron_results_url ~ '^https://([a-z0-9-]+\.)?sportron\.app([/?#].*)?$')
  );

-- No phone column on purpose: representatives are shown without phone numbers.
create table public.batch_reps (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  batch text not null check (char_length(batch) between 2 and 40),
  email text not null check (char_length(email) <= 120 and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  photo_url text not null default '' check (photo_url = '' or photo_url like 'https://res.cloudinary.com/%'),
  photo_public_id text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.media_items (
  id uuid primary key default gen_random_uuid(),
  section text not null check (section in ('gala', 'pregala')),
  kind text not null check (kind in ('image', 'video')),
  url text not null check (url like 'https://res.cloudinary.com/%'),
  public_id text not null,
  caption text not null default '' check (char_length(caption) <= 200),
  created_at timestamptz not null default now()
);
create index media_items_section_idx on public.media_items (section, created_at desc);

create table public.sponsors (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  tier text not null default '' check (char_length(tier) <= 40),
  website text not null default '' check (website = '' or website like 'https://%'),
  logo_url text not null default '' check (logo_url = '' or logo_url like 'https://res.cloudinary.com/%'),
  logo_public_id text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.pregala_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 120),
  body text not null check (char_length(body) between 2 and 3000),
  event_date date,
  created_at timestamptz not null default now()
);

alter table public.batch_reps enable row level security;
alter table public.media_items enable row level security;
alter table public.sponsors enable row level security;
alter table public.pregala_posts enable row level security;

revoke all on public.batch_reps, public.media_items, public.sponsors, public.pregala_posts
  from anon, authenticated;
grant select on public.batch_reps, public.media_items, public.sponsors, public.pregala_posts
  to anon, authenticated;
grant insert, update, delete on public.batch_reps, public.media_items, public.sponsors, public.pregala_posts
  to authenticated;

create policy "anyone reads reps" on public.batch_reps for select to anon, authenticated using (true);
create policy "admins write reps" on public.batch_reps for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "anyone reads media" on public.media_items for select to anon, authenticated using (true);
create policy "admins write media" on public.media_items for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "anyone reads sponsors" on public.sponsors for select to anon, authenticated using (true);
create policy "admins write sponsors" on public.sponsors for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "anyone reads pregala" on public.pregala_posts for select to anon, authenticated using (true);
create policy "admins write pregala" on public.pregala_posts for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
