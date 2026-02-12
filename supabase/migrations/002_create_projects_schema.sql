
-- Create Function to update updated_at if not exists
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Projects Table
create type project_status as enum ('planning', 'active', 'on_hold', 'completed', 'archived');

create table public.projects (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  client_id uuid references public.profiles(id), -- Optional linking to a client user
  client_name text, -- For quick display if no user link
  name text not null,
  address text,
  area_sqm numeric,
  budget_total numeric,
  start_date date default CURRENT_DATE,
  estimated_end_date date,
  status project_status default 'planning',
  cover_image_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS for Projects
alter table public.projects enable row level security;

create policy "Users can view projects of their organization"
  on public.projects for select
  using (
    organization_id in (
      select organization_id from public.profiles
      where id = auth.uid()
    )
  );

create policy "Users can insert projects for their organization"
  on public.projects for insert
  with check (
    organization_id in (
      select organization_id from public.profiles
      where id = auth.uid()
    )
  );

create policy "Users can update projects of their organization"
  on public.projects for update
  using (
    organization_id in (
      select organization_id from public.profiles
      where id = auth.uid()
    )
  );

-- Project Phases Table
create type phase_status as enum ('pending', 'in_progress', 'in_review', 'approved', 'completed');

create table public.project_phases (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid not null references public.projects(id) on delete cascade,
  name text not null,
  description text,
  order_index integer not null default 0,
  status phase_status default 'pending',
  start_date date,
  end_date date,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS for Phases
alter table public.project_phases enable row level security;

create policy "Users can view phases of their organization projects"
  on public.project_phases for select
  using (
    project_id in (
      select id from public.projects
      where organization_id in (
        select organization_id from public.profiles
        where id = auth.uid()
      )
    )
  );

create policy "Users can manage phases of their organization projects"
  on public.project_phases for all
  using (
    project_id in (
      select id from public.projects
      where organization_id in (
        select organization_id from public.profiles
        where id = auth.uid()
      )
    )
  );

-- Triggers for updated_at
create trigger on_project_updated
  before update on public.projects
  for each row execute procedure public.handle_updated_at();

create trigger on_phase_updated
  before update on public.project_phases
  for each row execute procedure public.handle_updated_at();
