-- Applications for complimentary Pro from linkist.ai/early-access after the UAE 55 offer closed, D98, 11 December 2026.
--
-- Run once in the SQL editor of Linkist's Supabase project (the same project as early_access_claims). Running it
-- again changes nothing. The website's server saves each application here with the project's secret key; until this
-- table exists, applications still reach the team by email (LEAD_TO) and the email says "not saved".
-- Nobody else can read or write the table: row level security is on with no policies, and the anon and authenticated
-- roles have no rights on it. The team reviews applications in the Table Editor and sets status.

create table if not exists public.complimentary_applications (
  id bigint generated always as identity primary key,
  applied_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 80),
  email text not null check (char_length(email) between 3 and 200 and email = lower(email)),
  mobile text not null check (char_length(mobile) between 8 and 30),
  preferred_plan text not null check (preferred_plan in ('free', 'essential', 'pro_paid', 'pro_complimentary', 'teams', 'enterprise')),
  reason text check (reason is null or char_length(reason) between 20 and 2000),
  status text not null default 'pending_review' check (status in ('pending_review', 'approved', 'declined')),
  source jsonb not null default '{}'::jsonb check (jsonb_typeof(source) = 'object'),
  lead_emailed boolean
);

comment on table public.complimentary_applications is
  'Applications for complimentary Pro (and other plan requests) from linkist.ai/early-access after 5 PM UAE time on 11 December 2026. Written only by the website with the secret key.';
comment on column public.complimentary_applications.status is 'pending_review when it arrives; the team sets approved or declined.';
comment on column public.complimentary_applications.reason is 'Why they should be considered; asked for only with Pro - Complimentary.';

create index if not exists complimentary_applications_email on public.complimentary_applications (email);

alter table public.complimentary_applications enable row level security;
revoke all on table public.complimentary_applications from anon, authenticated;
grant select, insert, update, delete on table public.complimentary_applications to service_role;
grant usage, select on sequence public.complimentary_applications_id_seq to service_role;
