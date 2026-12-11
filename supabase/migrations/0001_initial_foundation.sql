-- Eldia MVP 1: Initial Foundation Schema & RLS Baseline
-- Private by default. Public read access is strictly limited to published public works.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. Shared updated_at trigger helper
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 2. Profiles (public contributor metadata, never stores email or secrets)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique
    constraint profiles_username_format check (username ~ '^[a-z0-9_]{3,24}$'),
  display_name text not null
    constraint profiles_display_name_length check (char_length(trim(display_name)) between 2 and 60),
  bio text
    constraint profiles_bio_length check (bio is null or char_length(bio) <= 400),
  avatar_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone"
  on public.profiles for select
  to anon, authenticated
  using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- ---------------------------------------------------------------------------
-- 3. Notes / Manuscripts (private by default)
-- ---------------------------------------------------------------------------
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles (id) on delete cascade,
  title text not null
    constraint notes_title_length check (char_length(trim(title)) between 1 and 200),
  summary text
    constraint notes_summary_length check (summary is null or char_length(summary) <= 500),
  content text not null default '',
  subject text
    constraint notes_subject_length check (subject is null or char_length(trim(subject)) <= 80),
  visibility text not null default 'private'
    constraint notes_visibility_check check (visibility in ('private', 'public')),
  file_path text,
  file_name text,
  file_size bigint
    constraint notes_file_size_check check (file_size is null or file_size >= 0),
  mime_type text,
  is_archived boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists notes_author_id_idx
  on public.notes (author_id, updated_at desc);

create index if not exists notes_public_library_idx
  on public.notes (published_at desc)
  where visibility = 'public' and is_archived = false and published_at is not null;

create trigger notes_set_updated_at
  before update on public.notes
  for each row
  execute function public.set_updated_at();

alter table public.notes enable row level security;

create policy "Authors can view their own notes"
  on public.notes for select
  to authenticated
  using ((select auth.uid()) = author_id);

create policy "Published public notes are viewable by everyone"
  on public.notes for select
  to anon, authenticated
  using (
    visibility = 'public'
    and is_archived = false
    and published_at is not null
  );

create policy "Authors can insert their own notes"
  on public.notes for insert
  to authenticated
  with check ((select auth.uid()) = author_id);

create policy "Authors can update their own notes"
  on public.notes for update
  to authenticated
  using ((select auth.uid()) = author_id)
  with check ((select auth.uid()) = author_id);

create policy "Authors can delete their own notes"
  on public.notes for delete
  to authenticated
  using ((select auth.uid()) = author_id);

-- ---------------------------------------------------------------------------
-- 4. Storage buckets & policies (separate private and public paths)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('private-manuscripts', 'private-manuscripts', false, 10485760, array['application/pdf']),
  ('public-manuscripts', 'public-manuscripts', true, 10485760, array['application/pdf'])
on conflict (id) do nothing;

-- Private bucket: owner-only read, insert, update, delete under <uid>/...
create policy "Owners can read their private manuscript files"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'private-manuscripts'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Owners can upload their private manuscript files"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'private-manuscripts'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Owners can update their private manuscript files"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'private-manuscripts'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'private-manuscripts'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Owners can delete their private manuscript files"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'private-manuscripts'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- Public bucket: anyone can read; owners can manage under <uid>/...
create policy "Anyone can read public manuscript files"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'public-manuscripts');

create policy "Owners can upload public manuscript files"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'public-manuscripts'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Owners can update public manuscript files"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'public-manuscripts'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'public-manuscripts'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Owners can delete public manuscript files"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'public-manuscripts'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

