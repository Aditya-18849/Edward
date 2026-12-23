-- XFrame Athletics: lead capture and coach CRM.
-- Access model
--   anon           : no access to anything here. Enquiries arrive through POST /api/leads only.
--   service_role   : used by the Next.js server; may call submit_lead().
--   authenticated  : no access unless the user is listed in public.coaches.
--   coach          : may read leads and change lead_status / internal_notes. Nothing else.

create type public.lead_status as enum
  ('new', 'reviewed', 'contacted', 'consultation_booked', 'converted', 'not_interested');

create table public.coaches (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.leads (
  id                          uuid primary key default gen_random_uuid(),
  submission_id               uuid not null unique, -- generated once per completed quiz; makes retries idempotent
  full_name                   text not null check (char_length(btrim(full_name)) between 2 and 100),
  email                       text not null check (char_length(email) <= 254 and email = lower(email) and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  whatsapp_number             text not null check (whatsapp_number ~ '^[0-9]{5,14}$'),
  country_code                text not null check (country_code ~ '^\+[1-9][0-9]{0,3}$'),
  age                         smallint not null check (age between 18 and 100),
  height_cm                   numeric(4,1) not null check (height_cm between 120 and 230),
  weight_kg                   numeric(4,1) not null check (weight_kg between 30 and 300),
  primary_goal                text not null check (primary_goal in ('lose_fat','build_muscle','improve_physique','recomposition','improve_strength')),
  fitness_level               text not null check (fitness_level in ('beginner','intermediate','advanced')),
  activity_level              text not null check (activity_level in ('sedentary','light','moderate','high')),
  weekly_workout_availability text not null check (weekly_workout_availability in ('1-2','3-4','5-6','daily')),
  fitness_challenges          text[] not null check (
    cardinality(fitness_challenges) between 1 and 6
    and fitness_challenges <@ array['time','inconsistency','nutrition','no_progress','no_guidance','other']),
  preferred_start_timeline    text not null check (preferred_start_timeline in ('immediately','2_weeks','1_month','exploring')),
  additional_message          text check (char_length(additional_message) <= 1000),
  privacy_consent             boolean not null check (privacy_consent),
  privacy_policy_version      text not null check (char_length(privacy_policy_version) between 1 and 40),
  consent_timestamp           timestamptz not null default now(),
  lead_status                 public.lead_status not null default 'new',
  internal_notes              text not null default '' check (char_length(internal_notes) <= 10000),
  created_at                  timestamptz not null default now(),
  updated_at                  timestamptz not null default now()
);

create index leads_created_at_idx on public.leads (created_at desc);
create index leads_status_created_idx on public.leads (lead_status, created_at desc);
create index leads_goal_created_idx on public.leads (primary_goal, created_at desc);
create index leads_email_created_idx on public.leads (email, created_at desc);

-- Holds keyed hashes only, never an IP address or email. Rows older than a day are purged on write.
create table public.lead_rate_limits (
  key_hash   text not null,
  created_at timestamptz not null default now()
);
create index lead_rate_limits_idx on public.lead_rate_limits (key_hash, created_at);

create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;
create trigger leads_updated_at before update on public.leads
  for each row execute function public.set_updated_at();

-- SECURITY DEFINER so the policy can read public.coaches without exposing that table.
create function public.is_coach() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.coaches where user_id = (select auth.uid()));
$$;

-- Result: 'created' | 'duplicate' | 'rate_limited'
create function public.submit_lead(p_lead jsonb, p_ip_hash text) returns text
language plpgsql set search_path = '' as $$
declare
  v_email text := lower(btrim(p_lead ->> 'email'));
begin
  -- Serialise concurrent submissions from one visitor or email so the checks below cannot race.
  perform pg_advisory_xact_lock(hashtextextended(v_email, 1));
  perform pg_advisory_xact_lock(hashtextextended(p_ip_hash, 2));

  if exists (select 1 from public.leads where submission_id = (p_lead ->> 'submission_id')::uuid) then
    return 'duplicate';
  end if;

  delete from public.lead_rate_limits where created_at < now() - interval '1 day';
  if (select count(*) from public.lead_rate_limits
      where key_hash = p_ip_hash and created_at > now() - interval '1 hour') >= 5
     or (select count(*) from public.leads
         where email = v_email and created_at > now() - interval '1 day') >= 3 then
    return 'rate_limited';
  end if;
  insert into public.lead_rate_limits (key_hash) values (p_ip_hash);

  -- Same person, same answers, moments apart (for example a page reload): keep one record.
  if exists (
    select 1 from public.leads
    where email = v_email and created_at > now() - interval '10 minutes'
      and primary_goal = p_lead ->> 'primary_goal'
      and whatsapp_number = p_lead ->> 'whatsapp_number'
      and additional_message is not distinct from nullif(btrim(p_lead ->> 'additional_message'), '')
  ) then
    return 'duplicate';
  end if;

  insert into public.leads (
    submission_id, full_name, email, whatsapp_number, country_code, age, height_cm, weight_kg,
    primary_goal, fitness_level, activity_level, weekly_workout_availability, fitness_challenges,
    preferred_start_timeline, additional_message, privacy_consent, privacy_policy_version
  ) values (
    (p_lead ->> 'submission_id')::uuid, btrim(p_lead ->> 'full_name'), v_email,
    p_lead ->> 'whatsapp_number', p_lead ->> 'country_code',
    (p_lead ->> 'age')::smallint, (p_lead ->> 'height_cm')::numeric, (p_lead ->> 'weight_kg')::numeric,
    p_lead ->> 'primary_goal', p_lead ->> 'fitness_level', p_lead ->> 'activity_level',
    p_lead ->> 'weekly_workout_availability',
    array(select distinct jsonb_array_elements_text(p_lead -> 'fitness_challenges')),
    p_lead ->> 'preferred_start_timeline', nullif(btrim(p_lead ->> 'additional_message'), ''),
    (p_lead ->> 'privacy_consent')::boolean, p_lead ->> 'privacy_policy_version'
  );
  return 'created';
end $$;

-- SECURITY INVOKER (default): RLS applies, so a non-coach gets no rows.
create function public.lead_status_counts() returns table (status public.lead_status, total bigint)
language sql stable set search_path = '' as $$
  select lead_status, count(*) from public.leads group by lead_status;
$$;

alter table public.leads            enable row level security;
alter table public.coaches          enable row level security;
alter table public.lead_rate_limits enable row level security;

-- Supabase grants broad defaults on public; remove them and grant back the minimum.
revoke all on public.leads, public.coaches, public.lead_rate_limits from public, anon, authenticated;
revoke all on function public.submit_lead(jsonb, text), public.is_coach(), public.lead_status_counts(), public.set_updated_at()
  from public, anon, authenticated;

grant select on public.leads to authenticated;
grant update (lead_status, internal_notes) on public.leads to authenticated;
grant execute on function public.is_coach(), public.lead_status_counts() to authenticated;
grant execute on function public.submit_lead(jsonb, text) to service_role;
grant select, insert on public.leads to service_role;
grant select, insert, delete on public.lead_rate_limits to service_role;

create policy "Coaches read leads" on public.leads
  for select to authenticated using ((select public.is_coach()));
create policy "Coaches update leads" on public.leads
  for update to authenticated using ((select public.is_coach())) with check ((select public.is_coach()));
