create table public.members (
 id uuid primary key references auth.users on delete cascade,
 email text not null unique,
 role text not null check(role in ('admin','formateur','eleve')),
 active boolean not null default true
);
create table public.access_codes(
 email text primary key,
 digest text unique not null,
 role text not null check(role in ('admin','formateur','eleve')),
 expires timestamptz not null default now()+interval '7 days'
);
create table public.progress(
 member uuid references public.members on delete cascade,
 activity text not null,
 record jsonb not null check(jsonb_typeof(record)='object' and octet_length(record::text)<100000),
 updated timestamptz not null default now(),
 primary key(member,activity)
);
alter table public.members enable row level security;
alter table public.access_codes enable row level security;
alter table public.progress enable row level security;
revoke all on public.members,public.access_codes,public.progress from public,anon,authenticated;
grant select,insert,update,delete on public.members,public.access_codes,public.progress to service_role;
