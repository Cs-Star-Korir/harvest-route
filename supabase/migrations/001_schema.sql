-- ============================================================
-- Migration 001: Core schema
-- Harvest Route — run this first in the Supabase SQL editor
-- ============================================================

-- ── extensions ───────────────────────────────────────────────────────────────
create extension if not exists "pgcrypto";

-- ── users ─────────────────────────────────────────────────────────────────────
-- Extends auth.users. Populated by the trigger below.
create table public.users (
  id          uuid        primary key references auth.users(id) on delete cascade,
  email       text        not null unique,
  full_name   text        not null,
  phone       text        not null,
  role        text        not null default 'customer'
                          check (role in ('customer', 'admin', 'super_admin')),
  created_at  timestamptz not null default now()
);

-- ── addresses ─────────────────────────────────────────────────────────────────
create table public.addresses (
  id          uuid        primary key default gen_random_uuid(),
  user_id     uuid        not null references public.users(id) on delete cascade,
  label       text        not null,
  street      text        not null,
  city        text        not null,
  county      text        not null,
  is_default  boolean     not null default false
);

-- ── categories ────────────────────────────────────────────────────────────────
create table public.categories (
  id          uuid        primary key default gen_random_uuid(),
  name        text        not null unique,
  slug        text        not null unique,
  description text,
  image_url   text
);

-- ── products ──────────────────────────────────────────────────────────────────
create table public.products (
  id          uuid           primary key default gen_random_uuid(),
  category_id uuid           not null references public.categories(id),
  name        text           not null,
  slug        text           not null unique,
  description text,
  price       numeric(10,2)  not null check (price > 0),
  stock_count int            not null default 0 check (stock_count >= 0),
  image_url   text,
  tags        text[],
  is_active   boolean        not null default true,
  created_at  timestamptz    not null default now()
);

-- ── orders ────────────────────────────────────────────────────────────────────
create table public.orders (
  id                          uuid           primary key default gen_random_uuid(),
  user_id                     uuid           not null references public.users(id),
  address_id                  uuid           not null references public.addresses(id),
  status                      text           not null default 'pending'
                              check (status in ('pending','paid','dispatched','delivered','cancelled')),
  total_amount                numeric(10,2)  not null,
  mpesa_checkout_request_id   text,
  mpesa_receipt_number        text,
  created_at                  timestamptz    not null default now(),
  paid_at                     timestamptz
);

-- ── order_items ───────────────────────────────────────────────────────────────
create table public.order_items (
  id          uuid           primary key default gen_random_uuid(),
  order_id    uuid           not null references public.orders(id) on delete cascade,
  product_id  uuid           not null references public.products(id),
  quantity    int            not null check (quantity > 0),
  unit_price  numeric(10,2)  not null
);

-- ── audit_logs ────────────────────────────────────────────────────────────────
create table public.audit_logs (
  id          uuid        primary key default gen_random_uuid(),
  admin_id    uuid        not null references public.users(id),
  action      text        not null,
  entity_type text        not null,
  entity_id   uuid,
  details     jsonb,
  created_at  timestamptz not null default now()
);
