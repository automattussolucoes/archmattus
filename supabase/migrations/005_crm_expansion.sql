-- 1. Create Benefit Clubs Table
create table public.benefit_clubs (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid references public.organizations on delete cascade not null,
  name text not null,
  description text,
  active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Create Partners Table (suppliers/stores)
create table public.partners (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid references public.organizations on delete cascade not null,
  name text not null,
  category text,
  email text,
  phone text,
  website text,
  benefit_club_id uuid references public.benefit_clubs on delete set null,
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Create Club Members Table (professionals/associates)
create table public.club_members (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid references public.organizations on delete cascade not null,
  name text not null,
  email text,
  phone text,
  role text,
  benefit_club_id uuid references public.benefit_clubs on delete cascade,
  status text default 'active',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Create Visit Packages Table
create table public.visit_packages (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid references public.organizations on delete cascade not null,
  name text not null,
  total_visits integer not null,
  remaining_visits integer not null,
  price numeric(10,2),
  start_date date,
  end_date date,
  status text default 'active', -- active, completed, expired
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. Create Visits Table
create table public.visits (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid references public.organizations on delete cascade not null,
  partner_id uuid references public.partners on delete cascade, -- Optional link to partner
  client_id uuid references public.profiles on delete set null, -- Optional link to client
  project_id uuid references public.projects on delete set null, -- Optional link to project
  package_id uuid references public.visit_packages on delete set null, -- Optional link to package
  date timestamp with time zone not null,
  location text,
  notes text,
  status text default 'scheduled', -- scheduled, completed, cancelled
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. Create Referrals (Indicações) Table
create table public.referrals (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid references public.organizations on delete cascade not null,
  referrer_type text not null check (referrer_type in ('partner', 'benefit_club', 'client', 'other')),
  partner_id uuid references public.partners on delete set null,
  benefit_club_id uuid references public.benefit_clubs on delete set null,
  client_name text, -- Name of the potential client referred
  project_id uuid references public.projects on delete set null, -- Linked project if converted
  status text default 'pending', -- pending, contacted, converted, paid, rejected
  commission_value numeric(10,2),
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 7. Create Appointments (Agenda) Table
-- Can link to visits or be standalone meetings
create table public.appointments (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid references public.organizations on delete cascade not null,
  title text not null,
  start_time timestamp with time zone not null,
  end_time timestamp with time zone not null,
  description text,
  type text default 'meeting', -- meeting, visit, call, other
  visit_id uuid references public.visits on delete set null, -- Link to visits table if applicable
  project_id uuid references public.projects on delete set null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for all new tables
alter table public.benefit_clubs enable row level security;
alter table public.partners enable row level security;
alter table public.club_members enable row level security;
alter table public.visit_packages enable row level security;
alter table public.visits enable row level security;
alter table public.referrals enable row level security;
alter table public.appointments enable row level security;

-- Policies (Generic for Organization members)

-- Benefit Clubs
create policy "Users can view benefit clubs in their org" on public.benefit_clubs
  for select using (organization_id in (select organization_id from public.profiles where id = auth.uid()));
create policy "Users can manage benefit clubs in their org" on public.benefit_clubs
  for all using (organization_id in (select organization_id from public.profiles where id = auth.uid()));

-- Partners
create policy "Users can view partners in their org" on public.partners
  for select using (organization_id in (select organization_id from public.profiles where id = auth.uid()));
create policy "Users can manage partners in their org" on public.partners
  for all using (organization_id in (select organization_id from public.profiles where id = auth.uid()));

-- Club Members
create policy "Users can view club members in their org" on public.club_members
  for select using (organization_id in (select organization_id from public.profiles where id = auth.uid()));
create policy "Users can manage club members in their org" on public.club_members
  for all using (organization_id in (select organization_id from public.profiles where id = auth.uid()));

-- Visit Packages
create policy "Users can view visit packages in their org" on public.visit_packages
  for select using (organization_id in (select organization_id from public.profiles where id = auth.uid()));
create policy "Users can manage visit packages in their org" on public.visit_packages
  for all using (organization_id in (select organization_id from public.profiles where id = auth.uid()));

-- Visits
create policy "Users can view visits in their org" on public.visits
  for select using (organization_id in (select organization_id from public.profiles where id = auth.uid()));
create policy "Users can manage visits in their org" on public.visits
  for all using (organization_id in (select organization_id from public.profiles where id = auth.uid()));

-- Referrals
create policy "Users can view referrals in their org" on public.referrals
  for select using (organization_id in (select organization_id from public.profiles where id = auth.uid()));
create policy "Users can manage referrals in their org" on public.referrals
  for all using (organization_id in (select organization_id from public.profiles where id = auth.uid()));

-- Appointments
create policy "Users can view appointments in their org" on public.appointments
  for select using (organization_id in (select organization_id from public.profiles where id = auth.uid()));
create policy "Users can manage appointments in their org" on public.appointments
  for all using (organization_id in (select organization_id from public.profiles where id = auth.uid()));
