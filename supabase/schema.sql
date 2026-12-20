create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.shiny_dex_owner (
  singleton boolean primary key default true check (singleton),
  user_id uuid not null references auth.users(id) on delete restrict
);
revoke all on private.shiny_dex_owner from public, anon, authenticated;

create table if not exists public.shiny_entries (
  pokemon_id text primary key,
  caught boolean not null default true,
  game text,
  method text,
  encounters integer check (encounters is null or encounters >= 0),
  ball text,
  gender text,
  date date,
  obtained_time time without time zone,
  origin text,
  nickname text,
  location text,
  shiny_charm boolean
);

alter table public.shiny_entries add column if not exists nickname text;
alter table public.shiny_entries add column if not exists location text;
alter table public.shiny_entries add column if not exists shiny_charm boolean;
alter table public.shiny_entries add column if not exists obtained_time time without time zone;

drop policy if exists "Players can add their own shiny entries" on public.shiny_entries;
drop policy if exists "Players can update their own shiny entries" on public.shiny_entries;
drop policy if exists "Players can delete their own shiny entries" on public.shiny_entries;

do $$
declare
  owner_id uuid;
  profile_count integer;
  auth_user_count integer;
  existing_primary_key text;
  primary_key_definition text;
begin
  select user_id into owner_id
    from private.shiny_dex_owner
    where singleton;

  if owner_id is null then
    if to_regclass('public.player_profiles') is not null then
      execute 'select count(*) from public.player_profiles' into profile_count;
      if profile_count = 1 then
        execute 'select user_id from public.player_profiles limit 1' into owner_id;
      elsif profile_count > 1 then
        raise exception 'Several player profiles exist. No data was changed. Select the owner account explicitly before rerunning this schema.';
      end if;
    end if;

    if owner_id is null then
      select count(*) into auth_user_count from auth.users;
      if auth_user_count <> 1 then
        raise exception 'A single Auth user is required to initialize the personal dex owner. No data was changed.';
      end if;
      select id into owner_id from auth.users;
    end if;

    insert into private.shiny_dex_owner (singleton, user_id)
      values (true, owner_id)
      on conflict (singleton) do nothing;

    select user_id into owner_id
      from private.shiny_dex_owner
      where singleton;
  end if;

  if exists (
    select 1
      from information_schema.columns
      where table_schema = 'public'
        and table_name = 'shiny_entries'
        and column_name = 'player_id'
  ) then
    if exists (
      select 1
        from public.shiny_entries
        where player_id is distinct from owner_id
    ) then
      raise exception 'Shiny entries belong to more than the selected owner. No data was changed; back up or resolve the other players'' entries before rerunning.';
    end if;
  end if;

  select constraint_row.conname, pg_get_constraintdef(constraint_row.oid)
    into existing_primary_key, primary_key_definition
    from pg_constraint as constraint_row
    where constraint_row.conrelid = 'public.shiny_entries'::regclass
      and constraint_row.contype = 'p';

  if primary_key_definition is distinct from 'PRIMARY KEY (pokemon_id)' then
    if existing_primary_key is not null then
      execute format('alter table public.shiny_entries drop constraint %I', existing_primary_key);
    end if;

    if exists (
      select 1
        from information_schema.columns
        where table_schema = 'public'
          and table_name = 'shiny_entries'
          and column_name = 'player_id'
    ) then
      alter table public.shiny_entries drop column player_id;
    end if;

    alter table public.shiny_entries
      add constraint shiny_entries_pkey primary key (pokemon_id);
  elsif exists (
    select 1
      from information_schema.columns
      where table_schema = 'public'
        and table_name = 'shiny_entries'
        and column_name = 'player_id'
  ) then
    alter table public.shiny_entries drop column player_id;
  end if;
end
$$;

alter table public.shiny_entries enable row level security;

revoke all on public.shiny_entries from public, anon, authenticated;
grant select on public.shiny_entries to anon, authenticated;
grant insert, update, delete on public.shiny_entries to authenticated;

create or replace function public.can_edit_shiny_dex()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
      from private.shiny_dex_owner
      where singleton
        and user_id = (select auth.uid())
  );
$$;

revoke all on function public.can_edit_shiny_dex() from public, anon, authenticated;
grant execute on function public.can_edit_shiny_dex() to authenticated;

drop policy if exists "Anyone can view shiny entries" on public.shiny_entries;
create policy "Anyone can view shiny entries"
  on public.shiny_entries for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated editors can add shiny entries" on public.shiny_entries;
drop policy if exists "Authenticated editors can update shiny entries" on public.shiny_entries;
drop policy if exists "Authenticated editors can delete shiny entries" on public.shiny_entries;

create policy "Owner can add shiny entries"
  on public.shiny_entries for insert
  to authenticated
  with check (
    (select public.can_edit_shiny_dex())
    and (select auth.jwt()) ->> 'aal' = 'aal2'
  );

create policy "Owner can update shiny entries"
  on public.shiny_entries for update
  to authenticated
  using (
    (select public.can_edit_shiny_dex())
    and (select auth.jwt()) ->> 'aal' = 'aal2'
  )
  with check (
    (select public.can_edit_shiny_dex())
    and (select auth.jwt()) ->> 'aal' = 'aal2'
  );

create policy "Owner can delete shiny entries"
  on public.shiny_entries for delete
  to authenticated
  using (
    (select public.can_edit_shiny_dex())
    and (select auth.jwt()) ->> 'aal' = 'aal2'
  );

create or replace function public.replace_shiny_entries(p_entries jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not (select public.can_edit_shiny_dex())
    or coalesce((select auth.jwt()) ->> 'aal', '') <> 'aal2' then
    raise exception 'Owner authentication with MFA (AAL2) required';
  end if;
  if p_entries is null or jsonb_typeof(p_entries) <> 'array' then
    raise exception 'Entries must be a JSON array';
  end if;

  delete from public.shiny_entries;
  insert into public.shiny_entries
    (pokemon_id, caught, game, method, encounters, ball, gender, date, obtained_time, origin, nickname, location, shiny_charm)
  select pokemon_id, caught, game, method, encounters, ball, gender, date, obtained_time, origin, nickname, location, shiny_charm
  from jsonb_to_recordset(p_entries) as entry(
    pokemon_id text,
    caught boolean,
    game text,
    method text,
    encounters integer,
    ball text,
    gender text,
    date date,
    obtained_time time without time zone,
    origin text,
    nickname text,
    location text,
    shiny_charm boolean
  );
end;
$$;

revoke all on function public.replace_shiny_entries(jsonb) from public, anon, authenticated;
grant execute on function public.replace_shiny_entries(jsonb) to authenticated;

drop table if exists public.player_profiles;
