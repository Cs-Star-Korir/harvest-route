-- ============================================================
-- Migration 002: Auth trigger + Row Level Security
-- Run AFTER 001_schema.sql
-- ============================================================

-- ── handle_new_user trigger ───────────────────────────────────────────────────
-- Automatically inserts a public.users row whenever a new auth.users record
-- is created (i.e. on every registration).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.users (id, email, full_name, phone, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    'customer'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ── Row Level Security ────────────────────────────────────────────────────────

alter table public.users       enable row level security;
alter table public.addresses   enable row level security;
alter table public.categories  enable row level security;
alter table public.products    enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;
alter table public.audit_logs  enable row level security;

-- users
create policy "users: read own row"
  on public.users for select
  using (auth.uid() = id);

create policy "users: update own row"
  on public.users for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- addresses
create policy "addresses: read own"
  on public.addresses for select
  using (auth.uid() = user_id);

create policy "addresses: insert own"
  on public.addresses for insert
  with check (auth.uid() = user_id);

create policy "addresses: update own"
  on public.addresses for update
  using (auth.uid() = user_id);

create policy "addresses: delete own"
  on public.addresses for delete
  using (auth.uid() = user_id);

-- categories — public read, no customer write
create policy "categories: public read"
  on public.categories for select
  using (true);

-- products — customers see active only
create policy "products: public read active"
  on public.products for select
  using (is_active = true);

-- orders — customers see own orders only
create policy "orders: read own"
  on public.orders for select
  using (auth.uid() = user_id);

-- order_items — customers see items belonging to their orders
create policy "order_items: read own"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders
      where orders.id = order_items.order_id
      and orders.user_id = auth.uid()
    )
  );

-- audit_logs — no customer access at all
-- (service role bypasses RLS for all admin writes)
