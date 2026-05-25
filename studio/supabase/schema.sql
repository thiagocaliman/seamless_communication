-- AI Studio Schema
-- Run this in your Supabase SQL editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Projects
create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  description text,
  color text default '#7c3aed',
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Conversations
create table if not exists conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  project_id uuid references projects(id) on delete set null,
  title text not null default 'Nova conversa',
  model text not null default 'gpt-4o',
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Messages
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references conversations(id) on delete cascade not null,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  created_at timestamptz default now() not null
);

-- Lessons
create table if not exists lessons (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  project_id uuid references projects(id) on delete set null,
  title text not null default 'Nova aula',
  audio_url text,
  transcript text,
  script jsonb,
  status text not null default 'draft' check (status in ('draft', 'processing', 'ready', 'published')),
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Storage bucket for audio/files
insert into storage.buckets (id, name, public)
values ('studio-files', 'studio-files', false)
on conflict do nothing;

-- Row Level Security
alter table projects enable row level security;
alter table conversations enable row level security;
alter table messages enable row level security;
alter table lessons enable row level security;

-- RLS Policies
create policy "Users own their projects"
  on projects for all using (auth.uid() = user_id);

create policy "Users own their conversations"
  on conversations for all using (auth.uid() = user_id);

create policy "Users access messages via conversations"
  on messages for all using (
    exists (
      select 1 from conversations
      where conversations.id = messages.conversation_id
      and conversations.user_id = auth.uid()
    )
  );

create policy "Users own their lessons"
  on lessons for all using (auth.uid() = user_id);

-- Storage policies
create policy "Users access their own files"
  on storage.objects for all using (
    bucket_id = 'studio-files' and auth.uid()::text = (storage.foldername(name))[1]
  );

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_projects_updated_at
  before update on projects
  for each row execute function update_updated_at();

create trigger update_conversations_updated_at
  before update on conversations
  for each row execute function update_updated_at();

create trigger update_lessons_updated_at
  before update on lessons
  for each row execute function update_updated_at();
