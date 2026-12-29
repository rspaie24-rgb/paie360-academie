create table public.class_register (
 slot uuid primary key references public.lessons_calendar(id),
 revision bigint not null default 0,
 state jsonb not null
);
create unlogged table public.class_handshake (
 slot uuid not null references public.lessons_calendar(id),
 sender uuid not null,
 recipient uuid not null,
 source_tab uuid not null,
 target_tab uuid not null,
 description text not null check(octet_length(description)<=32000),
 primary key(slot,recipient,sender)
);
alter table public.class_register enable row level security;
alter table public.class_handshake enable row level security;
revoke all on public.class_register,public.class_handshake from public,anon,authenticated;
grant select,insert,update on public.class_register,public.class_handshake to service_role;
create function public.lock_started_class() returns trigger
 language plpgsql security invoker set search_path='' as $$
begin
 if exists(select from public.class_register where slot=old.id and state->>'phase' <> 'waiting')
 then raise exception 'class already started' using errcode='23514'; end if;
 return new;
end $$;
revoke execute on function public.lock_started_class() from public,anon,authenticated;
create trigger class_lock before update on public.lessons_calendar for each row execute function public.lock_started_class();
