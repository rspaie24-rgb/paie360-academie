create table public.academy_requests (
 id uuid primary key default gen_random_uuid(),
 fullname text not null check(length(fullname) between 2 and 100),
 email text not null check(length(email) between 5 and 254),
 preference text not null check(preference in ('quote','once','monthly')),
 applicant text not null check(applicant in ('individual','company')),
 organisation text not null default '' check(length(organisation)<=100),
 level text not null check(level in ('beginner','medium','advanced','unknown')),
 message text not null default '' check(length(message)<=800),
 status text not null default 'new' check(status in ('new','contact','quote','accepted','closed')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create unique index academy_requests_pending on public.academy_requests(lower(email)) where status in ('new','contact','quote');
alter table public.academy_requests enable row level security;
revoke all on public.academy_requests from public,anon,authenticated;
grant select,insert,update on public.academy_requests to service_role;
