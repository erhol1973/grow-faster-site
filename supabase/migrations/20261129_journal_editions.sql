-- Each row is a complete localized issue. The public five-page sample lives in the website.
create table public.journal_editions (
  issue text not null check (issue ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  locale text not null check (locale in ('nl', 'fr', 'en')),
  pages jsonb not null check (
    case when jsonb_typeof(pages) = 'array' then jsonb_array_length(pages) >= 30 else false end
  ),
  primary key (issue, locale)
);

alter table public.journal_editions enable row level security;
revoke all on public.journal_editions from public, anon, authenticated;
grant select on public.journal_editions to authenticated;
create policy journal_verified_read on public.journal_editions
  for select to authenticated
  using (
    (select auth.uid()) is not null
    and (select auth.jwt()->>'aal') = 'aal2'
    and coalesce((select auth.jwt()->>'is_anonymous'), 'false') = 'false'
  );
