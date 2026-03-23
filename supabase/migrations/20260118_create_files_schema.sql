-- Create a table to track files within repositories
-- This allows us to query file structure faster than listing storage objects
create table public.repository_files (
  id uuid default gen_random_uuid() primary key,
  repository_id uuid references public.repositories(id) on delete cascade not null,
  file_path text not null, -- Full path, e.g., "src/components/Button.tsx"
  file_name text not null, -- Just the name, e.g., "Button.tsx"
  is_folder boolean default false,
  size_bytes bigint,
  mime_type text,
  last_modified_at timestamptz default now(),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  
  -- Unique constraint: A file path must be unique within a repository
  unique(repository_id, file_path)
);

-- Enable RLS
alter table public.repository_files enable row level security;

-- Policies
create policy "Public files are viewable by everyone"
  on public.repository_files for select
  using ( exists (
    select 1 from public.repositories
    where id = repository_files.repository_id
    and is_private = false
  ));

create policy "Private files are viewable by owner"
  on public.repository_files for select
  using ( exists (
    select 1 from public.repositories
    where id = repository_files.repository_id
    and owner_id = auth.uid()
  ));

create policy "Owners can insert files"
  on public.repository_files for insert
  with check ( exists (
    select 1 from public.repositories
    where id = repository_files.repository_id
    and owner_id = auth.uid()
  ));

create policy "Owners can update files"
  on public.repository_files for update
  using ( exists (
    select 1 from public.repositories
    where id = repository_files.repository_id
    and owner_id = auth.uid()
  ));

create policy "Owners can delete files"
  on public.repository_files for delete
  using ( exists (
    select 1 from public.repositories
    where id = repository_files.repository_id
    and owner_id = auth.uid()
  ));

-- Storage Bucket Setup (This usually needs to be done in UI or via specific storage API, 
-- but we can *attempt* to insert into storage.buckets if permissions allow, 
-- or rely on the user to create the 'repo-files' bucket)

-- Note: You must create a public bucket named 'repo-files' in your Supabase Storage dashboard.
-- Policies for Storage:

-- 1. Allow public read for public repos (conceptually complex in storage policies alone, often easier to make bucket public or use signed URLs)
-- For this educational project, we will use a PUBLIC bucket for simplicity, 
-- but strictly enforce RLS on the `repository_files` table metadata.

