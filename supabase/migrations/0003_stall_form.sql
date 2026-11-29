-- Stall form v2: team size, more categories.
-- Run once in the Supabase SQL editor, BEFORE deploying the matching site code.

alter table public.stall_applications
  add column team_size int not null default 1 check (team_size between 1 and 6);

alter table public.stall_applications drop constraint if exists stall_applications_category_check;
alter table public.stall_applications add constraint stall_applications_category_check
  check (category in ('Food', 'Drinks', 'Merchandise', 'Games', 'Clothing', 'Art & crafts',
                      'Tech & gadgets', 'Services', 'Other'));

-- Same function as in 0001, plus p_team_size.
drop function public.submit_stall_application(text,text,text,text,text,text,text,text,text,text,text);

create function public.submit_stall_application(
  p_stall_type text, p_stall_name text, p_owner_name text, p_phone text, p_email text,
  p_category text, p_description text, p_proof_path text,
  p_cms_id text default null, p_batch text default null, p_cnic text default null,
  p_team_size int default 1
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
    cms_id, batch, cnic, team_size
  ) values (
    p_stall_type, trim(p_stall_name), trim(p_owner_name), trim(p_phone), v_email, p_category,
    trim(p_description), p_proof_path,
    case when p_stall_type = 'student' then nullif(trim(p_cms_id), '') end,
    case when p_stall_type = 'student' then nullif(trim(p_batch), '') end,
    case when p_stall_type = 'external' then nullif(trim(p_cnic), '') end,
    coalesce(p_team_size, 1)
  ) returning reference_code into v_code;
  return v_code;
end;
$$;

revoke all on function public.submit_stall_application(text,text,text,text,text,text,text,text,text,text,text,int) from public;
grant execute on function public.submit_stall_application(text,text,text,text,text,text,text,text,text,text,text,int) to anon, authenticated;
