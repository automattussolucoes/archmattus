
-- Create a table for project documents
create table public.project_documents (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid not null references public.projects(id) on delete cascade,
  phase_id uuid references public.project_phases(id) on delete set null,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  file_path text not null,
  file_type text,
  file_size numeric,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.project_documents enable row level security;

-- Create RLS Policies
create policy "Users can view docs of their organization"
  on public.project_documents for select
  using (
    organization_id in (
      select organization_id from public.profiles
      where id = auth.uid()
    )
  );

create policy "Users can insert docs into their organization"
  on public.project_documents for insert
  with check (
    organization_id in (
      select organization_id from public.profiles
      where id = auth.uid()
    )
  );

create policy "Users can delete docs from their organization"
  on public.project_documents for delete
  using (
    organization_id in (
      select organization_id from public.profiles
      where id = auth.uid()
    )
  );

-- Storage configuration (Note: Bucket creation usually requires API or UI, but we can set policies)
-- Assuming bucket 'project-documents' will be created manually or via Supabase UI
-- These policies are for the storage.objects table
create policy "Users can upload project documents"
on storage.objects for insert
with check (
  bucket_id = 'project-documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users can view project documents"
on storage.objects for select
using (
  bucket_id = 'project-documents'
);

-- Trigger for updated_at
create trigger handle_project_documents_updated_at
  before update on public.project_documents
  for each row
  execute procedure public.handle_updated_at();
