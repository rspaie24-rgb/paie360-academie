-- Sandbox only. Keep the enrollment and attendance tables separate.
create table public.academy_stripe_tests (
 id uuid primary key,
 actor uuid not null references public.members(id),
 service text not null check(service in ('training','coaching')),
 kind text not null check(kind in ('once','monthly','invoice')),
 price text not null,
 customer text,
 stripe_object text,
 created_at timestamptz not null default now()
);
create table public.academy_stripe_test_events (
 id text primary key,
 test_id uuid not null references public.academy_stripe_tests(id),
 kind text not null,
 object_id text not null,
 occurred bigint not null,
 state text not null
);
create index academy_test_events_order on public.academy_stripe_test_events(test_id,occurred desc);
alter table public.academy_stripe_tests enable row level security;
alter table public.academy_stripe_test_events enable row level security;
revoke all on public.academy_stripe_tests,public.academy_stripe_test_events from public,anon,authenticated;
grant select,insert,update on public.academy_stripe_tests to service_role;
grant select,insert on public.academy_stripe_test_events to service_role;
