create table public.academy_reviews (
 slot uuid references public.lessons_calendar(id),
 student uuid references public.members(id),
 content smallint not null check(content between 1 and 5),
 teaching smallint not null check(teaching between 1 and 5),
 tools smallint not null check(tools between 1 and 5),
 comment text not null default '' check(length(comment)<=1200),
 updated_at timestamptz not null default now(),
 primary key(slot,student)
);
create table public.academy_attestations (
 id uuid primary key default gen_random_uuid(),
 slot uuid not null references public.lessons_calendar(id),
 student uuid not null references public.members(id),
 issued_by uuid not null references public.members(id),
 issued_at timestamptz not null default now(),
 document jsonb not null,
 unique(slot,student)
);
create table public.academy_followup (
 slot uuid primary key references public.lessons_calendar(id),
 author uuid not null references public.members(id),
 action text not null check(length(action) between 1 and 1200),
 status text not null check(status in ('planned','ongoing','done')),
 updated_at timestamptz not null default now()
);
create table public.academy_directory (
 member uuid primary key references public.members(id),
 fullname text not null check(length(trim(fullname)) between 2 and 100)
);
alter table public.academy_reviews enable row level security;
alter table public.academy_attestations enable row level security;
alter table public.academy_followup enable row level security;
alter table public.academy_directory enable row level security;
revoke all on public.academy_reviews,public.academy_attestations,public.academy_followup,public.academy_directory from public,anon,authenticated;
grant select,insert,update on public.academy_reviews,public.academy_followup,public.academy_directory to service_role;
grant select,insert on public.academy_attestations to service_role;
create index academy_attestations_student on public.academy_attestations(student);
