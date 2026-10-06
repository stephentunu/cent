create type public.app_role as enum ('admin','client');
create type public.request_status as enum ('PENDING','REVIEWING','APPROVED','IN_PROGRESS','COMPLETED','REJECTED');
create type public.service_category as enum ('CUSTOM_SOFTWARE','MANAGED_CLOUD','DATA_AI','INTEGRATIONS','CYBERSECURITY','IT_SUPPORT');

create table public.profiles (
  id uuid primary key,
  full_name text,
  company text,
  phone text,
  created_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create policy "own roles readable" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "own profile read" on public.profiles for select to authenticated using (id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "own profile update" on public.profiles for update to authenticated using (id = auth.uid());
create policy "own profile insert" on public.profiles for insert to authenticated with check (id = auth.uid());

create table public.service_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  title text not null,
  category public.service_category not null,
  budget_kes integer not null check (budget_kes >= 0),
  description text not null,
  status public.request_status not null default 'PENDING',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.service_requests to authenticated;
grant all on public.service_requests to service_role;
alter table public.service_requests enable row level security;
create policy "clients read own, admins all" on public.service_requests for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "clients create own pending" on public.service_requests for insert to authenticated with check (user_id = auth.uid() and status = 'PENDING');
create policy "admins update" on public.service_requests for update to authenticated using (public.has_role(auth.uid(),'admin'));

create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid default auth.uid(),
  author_name text not null,
  company text,
  message text not null,
  rating integer not null default 5 check (rating between 1 and 5),
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);
grant select on public.feedback to anon;
grant select, insert, update, delete on public.feedback to authenticated;
grant all on public.feedback to service_role;
alter table public.feedback enable row level security;
create policy "public approved" on public.feedback for select to anon, authenticated using (is_approved or user_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "auth submit" on public.feedback for insert to authenticated with check (user_id = auth.uid() and is_approved = false);
create policy "admin moderate" on public.feedback for update to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin delete" on public.feedback for delete to authenticated using (public.has_role(auth.uid(),'admin'));

create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null,
  content text not null,
  author text not null default 'Centerbolt Engineering',
  published boolean not null default true,
  published_at timestamptz not null default now()
);
grant select on public.blog_posts to anon, authenticated;
grant all on public.blog_posts to service_role;
alter table public.blog_posts enable row level security;
create policy "published readable" on public.blog_posts for select to anon, authenticated using (published);

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, company) values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'company');
  insert into public.user_roles (user_id, role) values (new.id, 'client');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;
create trigger sr_touch before update on public.service_requests for each row execute function public.touch_updated_at();

insert into public.blog_posts (slug, title, excerpt, content, published_at) values
('pricing-in-kes', 'Why we quote Kenyan clients in KES', 'Pricing in shillings removed a whole category of procurement friction.', E'For years, local IT vendors quoted in USD and passed forex risk to clients. In 2024 we moved every Kenyan engagement to KES-denominated contracts.\n\nThe result: procurement cycles at our SACCO and logistics clients shortened by an average of three weeks, because finance teams no longer needed board approval for currency exposure.\n\nWe hedge the small share of our costs that are dollar-based (cloud compute, licences) internally. Clients see one number, in shillings, that does not move.', '2026-08-12'),
('mpesa-stk-push-lessons', 'Five lessons from 40 M-Pesa STK Push integrations', 'Callbacks fail, timeouts lie, and reconciliation is the real product.', E'Daraja''s STK Push is simple to call and hard to run in production.\n\n1. Treat the callback as a hint, not truth — always confirm via the transaction status query.\n2. Idempotency keys on your side are non-negotiable.\n3. Expect 2–5% of callbacks to never arrive.\n4. Reconcile nightly against the C2B statement.\n5. Show customers a clear "awaiting PIN" state; most drop-offs are UX, not network.', '2026-09-03'),
('core-banking-in-eleven-weeks', 'Integrating a SACCO core in eleven weeks', 'How a fixed-scope, milestone-gated plan kept a regulated rollout on time.', E'Riftline SACCO needed its member portal connected to a legacy core banking system ahead of a SASRA audit.\n\nWe split delivery into four gated milestones — read-only sync, statements, loan applications, and payments — each signed off in the client portal before the next began.\n\nNo milestone slipped by more than three days, and the audit closed with zero IT findings.', '2026-09-24');

insert into public.feedback (author_name, company, message, rating, is_approved) values
('Grace Mutua', 'CTO, Riftline SACCO', 'They integrated our core in eleven weeks. No drama.', 5, true),
('Amara Otieno', 'COO, Mwananchi Logistics', 'The portal kept everyone honest on timelines. We finally stopped chasing status emails.', 5, true),
('Kevin Wanjiru', 'IT Director, Serengeti Retail Group', 'Managed cloud costs dropped 31% in the first quarter.', 5, true);