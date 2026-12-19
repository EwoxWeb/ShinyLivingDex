create table if not exists public.player_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check (char_length(btrim(nickname)) between 2 and 32),
  created_at timestamptz not null default now()
);

create unique index if not exists player_profiles_nickname_lower_idx
  on public.player_profiles (lower(btrim(nickname)));

create table if not exists public.shiny_entries (
  player_id uuid not null references auth.users(id) on delete cascade,
  pokemon_id text not null,
  caught boolean not null default true,
  game text,
  method text,
  encounters integer check (encounters is null or encounters >= 0),
  ball text,
  gender text,
  date date,
  origin text,
  constraint shiny_entries_player_pkey primary key (player_id, pokemon_id)
);

alter table public.shiny_entries
  add column if not exists player_id uuid references auth.users(id) on delete cascade;

do $$
declare
  existing_user_count integer;
  existing_user_id uuid;
begin
  if exists (select 1 from public.shiny_entries where player_id is null) then
    select count(*) into existing_user_count from auth.users;
    if existing_user_count <> 1 then
      raise exception 'Legacy shiny entries need exactly one existing auth user to assign them safely. Create this schema before adding player accounts, or assign player_id manually.';
    end if;
    select id into existing_user_id from auth.users;
    update public.shiny_entries set player_id = existing_user_id where player_id is null;
  end if;
end
$$;

alter table public.shiny_entries alter column player_id set not null;

do $$
declare
  existing_primary_key text;
begin
  select conname
    into existing_primary_key
    from pg_constraint
    where conrelid = 'public.shiny_entries'::regclass
      and contype = 'p';

  if existing_primary_key is distinct from 'shiny_entries_player_pkey' then
    if existing_primary_key is not null then
      execute format('alter table public.shiny_entries drop constraint %I', existing_primary_key);
    end if;
    alter table public.shiny_entries
      add constraint shiny_entries_player_pkey primary key (player_id, pokemon_id);
  end if;
end
$$;

alter table public.player_profiles enable row level security;
alter table public.shiny_entries enable row level security;

revoke all on public.player_profiles, public.shiny_entries from public, anon, authenticated;
grant select on public.player_profiles, public.shiny_entries to anon, authenticated;
grant insert, update on public.player_profiles to authenticated;
grant insert, update, delete on public.shiny_entries to authenticated;

drop policy if exists "Anyone can view player profiles" on public.player_profiles;
create policy "Anyone can view player profiles"
  on public.player_profiles for select
  to anon, authenticated
  using (true);

drop policy if exists "Players can create their own profile" on public.player_profiles;
create policy "Players can create their own profile"
  on public.player_profiles for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and (select auth.jwt()) ->> 'aal' = 'aal2'
  );

drop policy if exists "Players can update their own profile" on public.player_profiles;
create policy "Players can update their own profile"
  on public.player_profiles for update
  to authenticated
  using (
    user_id = (select auth.uid())
    and (select auth.jwt()) ->> 'aal' = 'aal2'
  )
  with check (
    user_id = (select auth.uid())
    and (select auth.jwt()) ->> 'aal' = 'aal2'
  );

drop policy if exists "Anyone can view shiny entries" on public.shiny_entries;
create policy "Anyone can view shiny entries"
  on public.shiny_entries for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated editors can add shiny entries" on public.shiny_entries;
drop policy if exists "Authenticated editors can update shiny entries" on public.shiny_entries;
drop policy if exists "Authenticated editors can delete shiny entries" on public.shiny_entries;

drop policy if exists "Players can add their own shiny entries" on public.shiny_entries;
create policy "Players can add their own shiny entries"
  on public.shiny_entries for insert
  to authenticated
  with check (
    player_id = (select auth.uid())
    and (select auth.jwt()) ->> 'aal' = 'aal2'
  );

drop policy if exists "Players can update their own shiny entries" on public.shiny_entries;
create policy "Players can update their own shiny entries"
  on public.shiny_entries for update
  to authenticated
  using (
    player_id = (select auth.uid())
    and (select auth.jwt()) ->> 'aal' = 'aal2'
  )
  with check (
    player_id = (select auth.uid())
    and (select auth.jwt()) ->> 'aal' = 'aal2'
  );

drop policy if exists "Players can delete their own shiny entries" on public.shiny_entries;
create policy "Players can delete their own shiny entries"
  on public.shiny_entries for delete
  to authenticated
  using (
    player_id = (select auth.uid())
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

  delete from public.shiny_entries where player_id = auth.uid();
  insert into public.shiny_entries
    (player_id, pokemon_id, caught, game, method, encounters, ball, gender, date, origin)
  select auth.uid(), pokemon_id, caught, game, method, encounters, ball, gender, date, origin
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
