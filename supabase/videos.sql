insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('academy-videos','academy-videos',false,50331648,array['video/mp4','video/webm']);
create table public.academy_videos(
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references public.members(id),
 slot uuid references public.lessons_calendar(id),
 cohort uuid references public.cohorts(id),
 activity text not null check(length(activity) between 1 and 60),
 title text not null check(length(trim(title)) between 1 and 120),
 path text unique not null,
 published boolean not null default false,
 ready boolean not null default false,
 created_at timestamptz not null default now(),
 check((slot is null)=(cohort is null)),
 check(not published or ready)
);
create index videos_activity on public.academy_videos(activity,created_at desc);
create index videos_cohort on public.academy_videos(cohort);
alter table public.academy_videos enable row level security;
revoke all on public.academy_videos from public,anon,authenticated;
grant select,insert,update on public.academy_videos to service_role;
