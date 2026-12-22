begin;

-- Keep the snapshot immutable. The report and social card never need to query contacts.
create table if not exists reports (
  id uuid primary key,
  snapshot jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists leads (
  report_id uuid primary key references reports(id) on delete cascade,
  email text not null,
  company text,
  role text,
  spend_band text,
  interest text not null check (interest in ('report', 'alert', 'call')),
  created_at timestamptz not null default now()
);

create table if not exists report_limits (
  bucket text primary key,
  hits integer not null,
  expires_at timestamptz not null
);

create index if not exists report_expiry on report_limits(expires_at);

-- Connect with the table owner on the server. No anonymous or browser access.
alter table reports enable row level security;
alter table leads enable row level security;
alter table report_limits enable row level security;
commit;
