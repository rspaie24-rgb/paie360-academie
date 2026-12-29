create table public.cohorts (
 id uuid primary key default gen_random_uuid(),
 name text not null unique check (length(trim(name)) between 1 and 100),
 teacher uuid not null references public.members(id),
 students uuid[] not null default '{}'
);
create table public.lessons_calendar (
 id uuid primary key default gen_random_uuid(),
 cohort uuid not null references public.cohorts(id),
 activity text not null check(length(activity) between 1 and 60),
 day date not null,
 first_min integer not null check(first_min>=0),
 last_min integer not null check(last_min<=1440 and last_min>first_min),
 breaks jsonb not null default '[]',
 cancelled boolean not null default false
);
create index lessons_day on public.lessons_calendar(day,cohort);
alter table public.cohorts enable row level security;
alter table public.lessons_calendar enable row level security;
revoke all on public.cohorts,public.lessons_calendar from public,anon,authenticated;
grant select,insert,update on public.cohorts,public.lessons_calendar to service_role;
create function public.check_calendar_conflicts() returns trigger
 language plpgsql security invoker set search_path='' as $$
begin
 perform pg_advisory_xact_lock(740901);
 if exists (
  select 1 from public.lessons_calendar a
  join public.lessons_calendar b on a.day=b.day and a.id<b.id
    and a.first_min<b.last_min and b.first_min<a.last_min
  join public.cohorts ca on ca.id=a.cohort
  join public.cohorts cb on cb.id=b.cohort
  where not a.cancelled and not b.cancelled
    and (ca.teacher=cb.teacher or ca.students && cb.students)
    and (a.day >= (now() at time zone 'Europe/Paris')::date or tg_table_name='lessons_calendar')
 ) then raise exception 'calendar_conflict' using errcode='23P01'; end if;
 return null;
end $$;
revoke execute on function public.check_calendar_conflicts() from public,anon,authenticated;
create trigger calendar_guard after insert or update on public.lessons_calendar for each statement execute function public.check_calendar_conflicts();
create trigger cohort_guard after update on public.cohorts for each statement execute function public.check_calendar_conflicts();
