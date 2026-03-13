-- ============================================================
-- JAGUAR AI — Supabase Schema
-- Run this entire file in your Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ── PROFILES ──────────────────────────────────────────────
create table if not exists profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  full_name   text,
  avatar_url  text,
  created_at  timestamptz default now()
);

-- Auto-create profile on signup
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- ── DOCUMENTS ─────────────────────────────────────────────
-- Stores uploaded PDFs and images metadata
create table if not exists documents (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid references profiles(id) on delete cascade,
  name         text not null,
  type         text not null,          -- 'pdf' | 'image'
  storage_path text not null,          -- path in Supabase Storage bucket
  public_url   text,
  size_bytes   bigint,
  created_at   timestamptz default now()
);

-- ── INVESTORS ─────────────────────────────────────────────
-- Stores investor records for the network graph tool
create table if not exists investors (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid references profiles(id) on delete cascade,
  name        text not null,
  firm        text,
  stage       text,                    -- 'pre-seed' | 'seed' | 'series-a' etc.
  focus       text[],                  -- e.g. ['AI','FinTech']
  email       text,
  linkedin    text,
  twitter     text,
  notes       text,
  rank        int,
  created_at  timestamptz default now()
);

-- ── INTRO PATHS ───────────────────────────────────────────
-- Stores warm intro paths for network graph
create table if not exists intro_paths (
  id             uuid primary key default uuid_generate_v4(),
  user_id        uuid references profiles(id) on delete cascade,
  target_name    text not null,        -- e.g. 'Naval Ravikant'
  path_nodes     jsonb not null,       -- [{name, role, connection}]
  hops           int,
  strength       text,                 -- 'direct' | 'strong' | 'medium'
  notes          text,
  created_at     timestamptz default now()
);

-- ── CHAT HISTORY ──────────────────────────────────────────
-- Stores Jaguar AI agent conversations
create table if not exists chat_messages (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid references profiles(id) on delete cascade,
  role        text not null,           -- 'user' | 'assistant'
  content     text not null,
  session_id  uuid not null,
  created_at  timestamptz default now()
);

-- ── ROW LEVEL SECURITY ────────────────────────────────────
alter table profiles      enable row level security;
alter table documents     enable row level security;
alter table investors     enable row level security;
alter table intro_paths   enable row level security;
alter table chat_messages enable row level security;

-- profiles: users see only their own
create policy "Own profile" on profiles
  for all using (auth.uid() = id);

-- documents
create policy "Own documents" on documents
  for all using (auth.uid() = user_id);

-- investors
create policy "Own investors" on investors
  for all using (auth.uid() = user_id);

-- intro_paths
create policy "Own intro paths" on intro_paths
  for all using (auth.uid() = user_id);

-- chat_messages
create policy "Own messages" on chat_messages
  for all using (auth.uid() = user_id);

-- ── STORAGE BUCKETS ───────────────────────────────────────
-- Run these in Supabase Dashboard → Storage → New Bucket
-- OR uncomment if your Supabase plan supports storage API:

-- insert into storage.buckets (id, name, public)
-- values ('documents', 'documents', false);

-- Storage policy: authenticated users can upload to their own folder
-- create policy "User folder" on storage.objects
--   for all using (
--     bucket_id = 'documents' and
--     auth.uid()::text = (storage.foldername(name))[1]
--   );

-- ============================================================
-- DONE — your schema is ready
-- ============================================================
