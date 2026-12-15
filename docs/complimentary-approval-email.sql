-- The approval email for complimentary Pro, D104, 15 December 2026.
--
-- Run once in the SQL editor of Linkist's Supabase project, after complimentary-applications.sql. Running it again
-- changes nothing. From then on the website emails every application whose status is approved and whose
-- approval_emailed_at is empty, within about five minutes.
--
-- Anyone already approved when the website starts sending gets the email too. If some of them were told by hand, set
-- approval_emailed_at on their rows first.

alter table public.complimentary_applications
  add column if not exists approval_emailed_at timestamptz,
  add column if not exists approval_email_tries integer not null default 0;

comment on column public.complimentary_applications.approval_emailed_at is
  'When the approval email went out. Empty on an approved row means it is still owed; clear it and set approval_email_tries to 0 to send again.';
comment on column public.complimentary_applications.approval_email_tries is
  'How many times the website tried to send the approval email. It stops at 12, about an hour; set to 0 to try again.';
