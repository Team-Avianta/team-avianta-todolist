-- To-Do app schema for Supabase. Run once in the SQL Editor.
begin;

create table public.lists (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid()
             references auth.users (id) on delete cascade,
  name       text not null check (char_length(btrim(name)) between 1 and 100),
  created_at timestamptz not null default now()
);

create table public.items (
  id         uuid primary key default gen_random_uuid(),
  list_id    uuid not null references public.lists (id) on delete cascade,
  body       text not null check (char_length(btrim(body)) between 1 and 500),
  is_done    boolean not null default false,
  created_at timestamptz not null default now()
);

create index lists_user_id_idx on public.lists (user_id);
create index items_list_id_idx on public.items (list_id);

-- Row Level Security: each user only sees and changes their own rows
alter table public.lists enable row level security;
alter table public.items enable row level security;

create policy "own lists" on public.lists
  for all to authenticated
  using      (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "items in own lists" on public.items
  for all to authenticated
  using (exists (select 1 from public.lists l
                 where l.id = list_id and l.user_id = (select auth.uid())))
  with check (exists (select 1 from public.lists l
                 where l.id = list_id and l.user_id = (select auth.uid())));

-- Lists with their open-item count. security_invoker makes the view obey RLS.
create view public.list_summaries with (security_invoker = true) as
  select l.id, l.name, l.created_at,
         count(i.id) filter (where not i.is_done) as open_count
  from public.lists l
  left join public.items i on i.list_id = l.id
  group by l.id;

-- Grants: which actions the API may attempt at all
revoke all on public.lists, public.items, public.list_summaries
  from anon, authenticated;

grant select, delete on public.lists, public.items to authenticated;
grant insert (name), update (name) on public.lists to authenticated;
grant insert (list_id, body), update (body, is_done) on public.items to authenticated;
grant select on public.list_summaries to authenticated;

commit;
