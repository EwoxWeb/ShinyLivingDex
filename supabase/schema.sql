create table if not exists public.shiny_entries (
  pokemon_id text primary key,
  caught boolean not null default true,
  game text,
  method text,
  encounters integer check (encounters is null or encounters >= 0),
  ball text,
  gender text,
  date date,
  origin text
);

alter table public.shiny_entries enable row level security;

revoke all on public.shiny_entries from public, anon, authenticated;
grant select on public.shiny_entries to anon, authenticated;
grant insert, update, delete on public.shiny_entries to authenticated;

-- Keep public sign-ups disabled; every authenticated account can edit the shared dex.
drop policy if exists "Anyone can view shiny entries" on public.shiny_entries;
create policy "Anyone can view shiny entries"
  on public.shiny_entries for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated editors can add shiny entries" on public.shiny_entries;
create policy "Authenticated editors can add shiny entries"
  on public.shiny_entries for insert
  to authenticated
  with check (
    auth.uid() is not null
    and (select auth.jwt()) ->> 'aal' = 'aal2'
  );

drop policy if exists "Authenticated editors can update shiny entries" on public.shiny_entries;
create policy "Authenticated editors can update shiny entries"
  on public.shiny_entries for update
  to authenticated
  using (
    auth.uid() is not null
    and (select auth.jwt()) ->> 'aal' = 'aal2'
  )
  with check (
    auth.uid() is not null
    and (select auth.jwt()) ->> 'aal' = 'aal2'
  );

drop policy if exists "Authenticated editors can delete shiny entries" on public.shiny_entries;
create policy "Authenticated editors can delete shiny entries"
  on public.shiny_entries for delete
  to authenticated
  using (
    auth.uid() is not null
    and (select auth.jwt()) ->> 'aal' = 'aal2'
  );

create or replace function public.replace_shiny_entries(p_entries jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if auth.uid() is null or coalesce((select auth.jwt()) ->> 'aal', '') <> 'aal2' then
    raise exception 'Authentication with MFA (AAL2) required';
  end if;
  if p_entries is null or jsonb_typeof(p_entries) <> 'array' then
    raise exception 'Entries must be a JSON array';
  end if;

  delete from public.shiny_entries;
  insert into public.shiny_entries
    (pokemon_id, caught, game, method, encounters, ball, gender, date, origin)
  select pokemon_id, caught, game, method, encounters, ball, gender, date, origin
  from jsonb_to_recordset(p_entries) as entry(
    pokemon_id text,
    caught boolean,
    game text,
    method text,
    encounters integer,
    ball text,
    gender text,
    date date,
    origin text
  );
end;
$$;

revoke all on function public.replace_shiny_entries(jsonb) from public, anon, authenticated;
grant execute on function public.replace_shiny_entries(jsonb) to authenticated;
