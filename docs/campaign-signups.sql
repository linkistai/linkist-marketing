-- Sign-ups started on linkist.ai's campaign pages, first 100 Days of Love, D105, 16 December 2026.
--
-- Run once in the SQL editor of Linkist's own Supabase project, before the page goes live. Running it again changes
-- nothing. The website's server writes here with the project's secret key (SUPABASE_URL and SUPABASE_SECRET_KEY in
-- Vercel). Nobody else can read or write: row level security is on with no policies, and the anon and authenticated
-- roles have no rights on the table or the function. The team reads it in the Table Editor.
-- A row means the person typed their email and went on to the app. It does not mean that they finished signing up.

create table if not exists public.campaign_signups (
  id bigint generated always as identity primary key,
  campaign text not null check (char_length(campaign) between 1 and 60),
  email text not null check (char_length(email) between 3 and 200 and email = lower(email)),
  marketing_ok boolean not null default false,
  source jsonb not null default '{}'::jsonb check (jsonb_typeof(source) = 'object'),
  started_at timestamptz not null default now(),
  last_started_at timestamptz not null default now(),
  times_started integer not null default 1,
  unique (campaign, email)
);

comment on table public.campaign_signups is
  'Emails typed on a campaign page before going on to the app, one row per campaign and email. Written only by the website with the secret key.';
comment on column public.campaign_signups.marketing_ok is 'Ticked the optional box for tips and offers. Without it, write only about the offer they asked for.';
comment on column public.campaign_signups.source is 'The tracking tags of the ad the person first came from (utm_*, gclid, fbclid, li_fat_id).';

alter table public.campaign_signups enable row level security;
revoke all on table public.campaign_signups from anon, authenticated;
grant select, insert, update, delete on table public.campaign_signups to service_role;
grant usage, select on sequence public.campaign_signups_id_seq to service_role;

-- Adds a sign-up, or counts another try for the same email (the first time and tags are kept; the box stays ticked once ticked).
create or replace function public.record_campaign_signup(p_campaign text, p_email text, p_marketing boolean, p_source jsonb)
returns bigint
language sql
set search_path = ''
as $$
  insert into public.campaign_signups as c (campaign, email, marketing_ok, source)
  values (btrim(p_campaign), lower(btrim(p_email)), coalesce(p_marketing, false), coalesce(p_source, '{}'::jsonb))
  on conflict (campaign, email) do update
    set marketing_ok = c.marketing_ok or excluded.marketing_ok,
        last_started_at = now(),
        times_started = c.times_started + 1
  returning c.id;
$$;

revoke all on function public.record_campaign_signup(text, text, boolean, jsonb) from public, anon, authenticated;
grant execute on function public.record_campaign_signup(text, text, boolean, jsonb) to service_role;
