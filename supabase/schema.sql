create extension if not exists pgcrypto with schema extensions;

create table if not exists public.site_settings (
  id integer primary key check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_secrets (
  id integer primary key check (id = 1),
  pin_hash text not null
);

insert into public.admin_secrets (id, pin_hash)
values (1, extensions.crypt('2027', extensions.gen_salt('bf')))
on conflict (id) do nothing;

insert into public.site_settings (id, data)
values (1, '{}'::jsonb)
on conflict (id) do nothing;

create table if not exists public.media_items (
  id uuid primary key default gen_random_uuid(),
  section text not null check (section in ('hero', 'portrait', 'story', 'venue', 'gallery')),
  image_url text not null,
  storage_path text,
  caption text not null default '',
  author_name text not null default '',
  sort_order integer not null default 0,
  is_approved boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  guest_name text not null check (char_length(trim(guest_name)) >= 2),
  status text not null check (status in ('yes', 'no', 'maybe')),
  guests_count integer not null default 1 check (guests_count between 1 and 10),
  note text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  author_name text not null check (char_length(trim(author_name)) >= 2),
  message text not null check (char_length(trim(message)) >= 3),
  is_approved boolean not null default true,
  created_at timestamptz not null default now()
);

create or replace function public.check_admin_pin(p_pin text)
returns boolean
language sql
security definer
set search_path = public, extensions
as $$
  select exists (
    select 1
    from public.admin_secrets
    where id = 1
      and pin_hash = crypt(coalesce(p_pin, ''), pin_hash)
  );
$$;

create or replace function public.set_wish_approval()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_mod boolean;
begin
  select coalesce((data->'settings'->>'wishModeration')::boolean, false)
    into v_mod
  from public.site_settings
  where id = 1;

  new.is_approved := not coalesce(v_mod, false);
  return new;
end;
$$;

drop trigger if exists trg_wish_approval on public.wishes;
create trigger trg_wish_approval
before insert on public.wishes
for each row
execute function public.set_wish_approval();

alter table public.admin_secrets enable row level security;
alter table public.site_settings enable row level security;
alter table public.media_items enable row level security;
alter table public.rsvps enable row level security;
alter table public.wishes enable row level security;

drop policy if exists "Public read settings" on public.site_settings;
create policy "Public read settings"
  on public.site_settings
  for select
  using (true);

drop policy if exists "Public read approved media" on public.media_items;
create policy "Public read approved media"
  on public.media_items
  for select
  using (is_approved = true);

drop policy if exists "Guest insert gallery media" on public.media_items;
create policy "Guest insert gallery media"
  on public.media_items
  for insert
  with check (
    section = 'gallery'
    and coalesce(
      (select (data->'settings'->>'guestUpload')::boolean from public.site_settings where id = 1),
      true
    ) = true
  );

drop policy if exists "Public insert rsvp" on public.rsvps;
create policy "Public insert rsvp"
  on public.rsvps
  for insert
  with check (true);

drop policy if exists "Public read approved wishes" on public.wishes;
create policy "Public read approved wishes"
  on public.wishes
  for select
  using (is_approved = true);

drop policy if exists "Public insert wishes" on public.wishes;
create policy "Public insert wishes"
  on public.wishes
  for insert
  with check (true);

create or replace function public.admin_update_settings(p_pin text, p_data jsonb)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.check_admin_pin(p_pin) then
    raise exception 'INVALID_PIN';
  end if;

  insert into public.site_settings (id, data, updated_at)
  values (1, p_data, now())
  on conflict (id) do update
    set data = excluded.data,
        updated_at = now();
end;
$$;

create or replace function public.admin_get_rsvps(p_pin text)
returns setof public.rsvps
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.check_admin_pin(p_pin) then
    raise exception 'INVALID_PIN';
  end if;

  return query
  select *
  from public.rsvps
  order by created_at desc;
end;
$$;

create or replace function public.admin_delete_rsvp(p_pin text, p_id uuid)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.check_admin_pin(p_pin) then
    raise exception 'INVALID_PIN';
  end if;

  delete from public.rsvps where id = p_id;
end;
$$;

create or replace function public.admin_get_all_wishes(p_pin text)
returns setof public.wishes
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.check_admin_pin(p_pin) then
    raise exception 'INVALID_PIN';
  end if;

  return query
  select *
  from public.wishes
  order by created_at desc;
end;
$$;

create or replace function public.admin_toggle_wish(p_pin text, p_id uuid, p_approved boolean)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.check_admin_pin(p_pin) then
    raise exception 'INVALID_PIN';
  end if;

  update public.wishes
  set is_approved = p_approved
  where id = p_id;
end;
$$;

create or replace function public.admin_delete_wish(p_pin text, p_id uuid)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.check_admin_pin(p_pin) then
    raise exception 'INVALID_PIN';
  end if;

  delete from public.wishes where id = p_id;
end;
$$;

create or replace function public.admin_get_all_media(p_pin text)
returns setof public.media_items
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.check_admin_pin(p_pin) then
    raise exception 'INVALID_PIN';
  end if;

  return query
  select *
  from public.media_items
  order by section asc, sort_order asc, created_at asc;
end;
$$;

create or replace function public.admin_upsert_media(
  p_pin text,
  p_id uuid,
  p_section text,
  p_image_url text,
  p_storage_path text,
  p_caption text,
  p_author_name text,
  p_sort_order integer,
  p_is_approved boolean
)
returns public.media_items
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_row public.media_items;
begin
  if not public.check_admin_pin(p_pin) then
    raise exception 'INVALID_PIN';
  end if;

  insert into public.media_items (
    id,
    section,
    image_url,
    storage_path,
    caption,
    author_name,
    sort_order,
    is_approved
  )
  values (
    coalesce(p_id, gen_random_uuid()),
    p_section,
    p_image_url,
    p_storage_path,
    coalesce(p_caption, ''),
    coalesce(p_author_name, ''),
    coalesce(p_sort_order, 0),
    coalesce(p_is_approved, true)
  )
  on conflict (id) do update
    set section = excluded.section,
        image_url = excluded.image_url,
        storage_path = excluded.storage_path,
        caption = excluded.caption,
        author_name = excluded.author_name,
        sort_order = excluded.sort_order,
        is_approved = excluded.is_approved
  returning * into v_row;

  return v_row;
end;
$$;

create or replace function public.admin_delete_media(p_pin text, p_id uuid)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.check_admin_pin(p_pin) then
    raise exception 'INVALID_PIN';
  end if;

  delete from public.media_items where id = p_id;
end;
$$;

create or replace function public.admin_change_pin(p_old text, p_new text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.check_admin_pin(p_old) then
    raise exception 'INVALID_PIN';
  end if;

  if char_length(trim(p_new)) < 4 then
    raise exception 'PIN_TOO_SHORT';
  end if;

  update public.admin_secrets
  set pin_hash = crypt(trim(p_new), gen_salt('bf'))
  where id = 1;
end;
$$;

grant execute on function
  public.check_admin_pin(text),
  public.admin_update_settings(text, jsonb),
  public.admin_get_rsvps(text),
  public.admin_delete_rsvp(text, uuid),
  public.admin_get_all_wishes(text),
  public.admin_toggle_wish(text, uuid, boolean),
  public.admin_delete_wish(text, uuid),
  public.admin_get_all_media(text),
  public.admin_upsert_media(text, uuid, text, text, text, text, text, integer, boolean),
  public.admin_delete_media(text, uuid),
  public.admin_change_pin(text, text)
to anon, authenticated;

insert into storage.buckets (id, name, public)
values ('wedding-media', 'wedding-media', true)
on conflict (id) do nothing;

drop policy if exists "Public read wedding media" on storage.objects;
create policy "Public read wedding media"
  on storage.objects
  for select
  using (bucket_id = 'wedding-media');

drop policy if exists "Public upload wedding media" on storage.objects;
create policy "Public upload wedding media"
  on storage.objects
  for insert
  with check (bucket_id = 'wedding-media');

do $$
begin
  alter publication supabase_realtime add table public.wishes;
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.media_items;
exception
  when duplicate_object then null;
end $$;
