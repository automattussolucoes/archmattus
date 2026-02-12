-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Create Organizations Table
create table public.organizations (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text unique,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Create Profiles Table (extends auth.users)
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  organization_id uuid references public.organizations on delete cascade,
  email text,
  full_name text,
  role text check (role in ('owner', 'architect', 'interior', 'finance', 'client', 'admin')) default 'owner',
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Row Level Security (RLS)

-- Organizations: Only members can view their own organization
alter table public.organizations enable row level security;

create policy "Users can view their own organization"
  on public.organizations for select
  using (
    id in (
      select organization_id from public.profiles
      where id = auth.uid()
    )
  );

-- Profiles: Members can view profiles in their same organization
alter table public.profiles enable row level security;

create policy "Users can view members of their own organization"
  on public.profiles for select
  using (
    organization_id in (
      select organization_id from public.profiles
      where id = auth.uid()
    )
  );

create policy "Users can update their own profile"
  on public.profiles for update
  using ( id = auth.uid() );

-- 4. Trigger to Handle New User Signup
-- This function assumes metadata contains 'firm_name'
create or replace function public.handle_new_user()
returns trigger as $$
declare
  new_org_id uuid;
begin
  -- If user provides a 'firm_name' in metadata, create a NEW organization (Owner flow)
  if new.raw_user_meta_data->>'firm_name' is not null then
    insert into public.organizations (name)
    values (new.raw_user_meta_data->>'firm_name')
    returning id into new_org_id;

    insert into public.profiles (id, organization_id, email, full_name, role)
    values (
      new.id,
      new_org_id,
      new.email,
      new.raw_user_meta_data->>'full_name',
      'owner'
    );
  
  -- If user was invited (checking invite_token or similar logic, simplified here), logic would differ.
  -- For MVP: We assume direct sign up is always an "Owner" creating an org.
  -- Invited users should be handled differently (e.g., via specialized invite function).
  
  end if;
  return new;
end;
$$ language plpgsql security definer;

-- Trigger on auth.users
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
