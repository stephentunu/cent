create policy "admins manage roles insert" on public.user_roles for insert to authenticated with check (public.has_role(auth.uid(),'admin'));
create policy "admins manage roles delete" on public.user_roles for delete to authenticated using (public.has_role(auth.uid(),'admin') and user_id <> auth.uid());
grant insert, delete on public.user_roles to authenticated;

create table public.letterhead_settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.letterhead_settings to authenticated;
grant all on public.letterhead_settings to service_role;
alter table public.letterhead_settings enable row level security;
create policy "admins read letterhead" on public.letterhead_settings for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admins insert letterhead" on public.letterhead_settings for insert to authenticated with check (public.has_role(auth.uid(),'admin'));
create policy "admins update letterhead" on public.letterhead_settings for update to authenticated using (public.has_role(auth.uid(),'admin'));