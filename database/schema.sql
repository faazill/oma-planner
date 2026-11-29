create table if not exists public.oma_workspaces (
  mode text primary key check (mode in ('demo','live')),
  revision integer not null default 0,
  payload jsonb not null
);
alter table public.oma_workspaces enable row level security;
revoke all on public.oma_workspaces from anon, authenticated;
grant select, insert, update on public.oma_workspaces to service_role;

create table if not exists public.oma_private (
  mode text primary key,
  revision integer not null default 0,
  payload jsonb not null
);
alter table public.oma_private enable row level security;
revoke all on public.oma_private from public, anon, authenticated;
grant select, insert, update on public.oma_private to service_role;
