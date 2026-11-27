-- Stall registration: tables, access rules and private payment-proof storage.

create table public.admins (
  email text primary key check (email = lower(email) and email like '%_@_%'),
  added_at timestamptz not null default now()
);

create table public.settings (
  id int primary key default 1 check (id = 1),
  registration_open boolean not null default true,
  student_fee int check (student_fee >= 0),
  external_fee int check (external_fee >= 0),
  bank_name text not null default '',
  account_title text not null default '',
  account_number text not null default '',
  payment_note text not null default ''
);
insert into public.settings (id) values (1);

create table public.stall_applications (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique
    default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  stall_type text not null check (stall_type in ('student', 'external')),
  stall_name text not null check (char_length(stall_name) between 2 and 80),
  owner_name text not null check (char_length(owner_name) between 2 and 80),
  phone text not null check (phone ~ '^\+?[0-9 -]{10,16}$'),
  email text not null check (char_length(email) <= 120 and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  category text not null check (category in ('Food', 'Drinks', 'Merchandise', 'Games', 'Other')),
  description text not null check (char_length(description) between 5 and 600),
  cms_id text check (char_length(cms_id) between 3 and 20),
  batch text check (char_length(batch) between 2 and 30),
  cnic text check (cnic ~ '^[0-9]{5}-?[0-9]{7}-?[0-9]$'),
  proof_path text not null unique,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_note text not null default '' check (char_length(admin_note) <= 300),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by text,
  constraint student_fields check (stall_type <> 'student' or (cms_id is not null and batch is not null)),
  constraint external_fields check (stall_type <> 'external' or cnic is not null)
);
create index stall_applications_created_idx on public.stall_applications (created_at desc);

-- An admin is a Google-authenticated user whose email is on the allowlist.
create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce((auth.jwt() -> 'app_metadata' -> 'providers') ? 'google', false)
    and exists (select 1 from public.admins a where a.email = lower(auth.jwt() ->> 'email'));
$$;

create function public.stamp_review() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.reviewed_at := now();
  new.reviewed_by := lower(auth.jwt() ->> 'email');
  return new;
end;
$$;

create trigger stall_applications_review
  before update on public.stall_applications
  for each row execute function public.stamp_review();

-- The only way the public can create an application.
create function public.submit_stall_application(
  p_stall_type text, p_stall_name text, p_owner_name text, p_phone text, p_email text,
  p_category text, p_description text, p_proof_path text,
  p_cms_id text default null, p_batch text default null, p_cnic text default null
) returns text
language plpgsql security definer set search_path = ''
as $$
declare
  v_code text;
  v_email text := lower(trim(p_email));
  v_settings public.settings;
begin
  select * into v_settings from public.settings where id = 1;
  if not v_settings.registration_open then
    raise exception 'Stall registration is closed.';
  end if;
  if v_settings.account_number = ''
     or (p_stall_type = 'student' and v_settings.student_fee is null)
     or (p_stall_type = 'external' and v_settings.external_fee is null) then
    raise exception 'Payment details have not been announced yet.';
  end if;
  if not exists (
    select 1 from storage.objects o where o.bucket_id = 'payment-proofs' and o.name = p_proof_path
  ) then
    raise exception 'Payment proof was not uploaded.';
  end if;
  if (select count(*) from public.stall_applications a
      where a.email = v_email and a.status = 'pending') >= 5 then
    raise exception 'Too many pending applications for this email.';
  end if;

  insert into public.stall_applications (
    stall_type, stall_name, owner_name, phone, email, category, description, proof_path,
    cms_id, batch, cnic
  ) values (
    p_stall_type, trim(p_stall_name), trim(p_owner_name), trim(p_phone), v_email, p_category,
    trim(p_description), p_proof_path,
    case when p_stall_type = 'student' then nullif(trim(p_cms_id), '') end,
    case when p_stall_type = 'student' then nullif(trim(p_batch), '') end,
    case when p_stall_type = 'external' then nullif(trim(p_cnic), '') end
  ) returning reference_code into v_code;
  return v_code;
end;
$$;

-- Status lookup by reference code. Returns no contact or identity data.
create function public.get_stall_status(p_code text)
returns table (stall_name text, stall_type text, status text, admin_note text, created_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select a.stall_name, a.stall_type, a.status, a.admin_note, a.created_at
  from public.stall_applications a
  where a.reference_code = upper(trim(p_code));
$$;

alter table public.admins enable row level security;
alter table public.settings enable row level security;
alter table public.stall_applications enable row level security;

revoke all on public.admins, public.settings, public.stall_applications from anon, authenticated;
grant select, insert, delete on public.admins to authenticated;
grant select on public.settings to anon, authenticated;
grant update on public.settings to authenticated;
grant select, delete on public.stall_applications to authenticated;
grant update (status, admin_note) on public.stall_applications to authenticated;

create policy "admins read admins" on public.admins
  for select to authenticated using (public.is_admin());
create policy "admins add admins" on public.admins
  for insert to authenticated with check (public.is_admin());
create policy "admins remove others" on public.admins
  for delete to authenticated
  using (public.is_admin() and email <> lower(auth.jwt() ->> 'email'));

create policy "anyone reads settings" on public.settings
  for select to anon, authenticated using (true);
create policy "admins edit settings" on public.settings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "admins read applications" on public.stall_applications
  for select to authenticated using (public.is_admin());
create policy "admins review applications" on public.stall_applications
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admins delete applications" on public.stall_applications
  for delete to authenticated using (public.is_admin());

revoke all on function public.is_admin() from public, anon, authenticated;
revoke all on function public.stamp_review() from public, anon, authenticated;
revoke all on function public.submit_stall_application(text,text,text,text,text,text,text,text,text,text,text) from public;
revoke all on function public.get_stall_status(text) from public;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.submit_stall_application(text,text,text,text,text,text,text,text,text,text,text) to anon, authenticated;
grant execute on function public.get_stall_status(text) to anon, authenticated;

-- Private bucket: the public may only add new files; only admins may read or delete them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('payment-proofs', 'payment-proofs', false, 5242880,
        array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);

create policy "anyone uploads a proof" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'payment-proofs'
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|pdf)$');
create policy "admins read proofs" on storage.objects
  for select to authenticated
  using (bucket_id = 'payment-proofs' and public.is_admin());
create policy "admins delete proofs" on storage.objects
  for delete to authenticated
  using (bucket_id = 'payment-proofs' and public.is_admin());
