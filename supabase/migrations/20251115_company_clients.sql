-- Enable UUID generation
create extension if not exists pgcrypto;

-- Create company_clients table
create table if not exists public.company_clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  document text,
  phone text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Row Level Security
alter table public.company_clients enable row level security;

-- Policies: only master/admin can read/write
drop policy if exists company_clients_read_admins on public.company_clients;
create policy company_clients_read_admins
  on public.company_clients
  for select
  using ((auth.jwt() ->> 'role') in ('master','admin'));

drop policy if exists company_clients_write_admins on public.company_clients;
create policy company_clients_write_admins
  on public.company_clients
  for insert
  with check ((auth.jwt() ->> 'role') in ('master','admin'));

drop policy if exists company_clients_update_admins on public.company_clients;
create policy company_clients_update_admins
  on public.company_clients
  for update
  using ((auth.jwt() ->> 'role') in ('master','admin'))
  with check ((auth.jwt() ->> 'role') in ('master','admin'));

drop policy if exists company_clients_delete_admins on public.company_clients;
create policy company_clients_delete_admins
  on public.company_clients
  for delete
  using ((auth.jwt() ->> 'role') in ('master','admin'));

-- Helpful index for name search
create index if not exists idx_company_clients_name on public.company_clients using gin (to_tsvector('portuguese', coalesce(name,'')));

