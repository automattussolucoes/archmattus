
-- Financial Transactions
create type transaction_type as enum ('income', 'expense');
create type transaction_status as enum ('pending', 'paid', 'overdue', 'cancelled');

create table public.financial_transactions (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid not null references public.projects(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  type transaction_type not null,
  category text,
  description text not null,
  amount numeric not null default 0,
  due_date date not null,
  payment_date date,
  status transaction_status default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS for Financial Transactions
alter table public.financial_transactions enable row level security;

create policy "Users can view transactions of their organization"
  on public.financial_transactions for select
  using (
    organization_id in (
      select organization_id from public.profiles
      where id = auth.uid()
    )
  );

create policy "Users can manage transactions of their organization"
  on public.financial_transactions for all
  using (
    organization_id in (
      select organization_id from public.profiles
      where id = auth.uid()
    )
  );

-- Trigger for updated_at
create trigger on_transaction_updated
  before update on public.financial_transactions
  for each row execute procedure public.handle_updated_at();
