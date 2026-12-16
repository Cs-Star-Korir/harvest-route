-- ============================================================
-- Seed data — Harvest Route
-- Run AFTER migrations 001 and 002
-- ============================================================

-- ── Categories ────────────────────────────────────────────────────────────────
insert into public.categories (id, name, slug, description) values
  ('a1b2c3d4-0001-0001-0001-000000000001', 'Oats',    'oats',    'Stone-cut and rolled oats from South African farms'),
  ('a1b2c3d4-0002-0002-0002-000000000002', 'Muesli',  'muesli',  'Artisan muesli blends with seeds, nuts, and dried fruit'),
  ('a1b2c3d4-0003-0003-0003-000000000003', 'Granola', 'granola', 'Toasted granola clusters, lightly sweetened with honey');

-- ── Products ──────────────────────────────────────────────────────────────────
insert into public.products (id, category_id, name, slug, description, price, stock_count, tags, is_active) values
  (
    'b1c2d3e4-0001-0001-0001-000000000001',
    'a1b2c3d4-0001-0001-0001-000000000001',
    'Classic Rolled Oats 1kg',
    'classic-rolled-oats-1kg',
    'Traditional rolled oats — smooth texture, perfect for porridge or baking. Sourced from the Western Cape.',
    580.00, 50,
    array['oats','rolled','breakfast','gluten-free'],
    true
  ),
  (
    'b1c2d3e4-0002-0002-0002-000000000002',
    'a1b2c3d4-0001-0001-0001-000000000001',
    'Steel-Cut Oats 500g',
    'steel-cut-oats-500g',
    'Coarse-cut whole oat groats. Slower to cook, richer flavour, higher fibre.',
    450.00, 35,
    array['oats','steel-cut','high-fibre','breakfast'],
    true
  ),
  (
    'b1c2d3e4-0003-0003-0003-000000000003',
    'a1b2c3d4-0002-0002-0002-000000000002',
    'Cape Sunrise Muesli 750g',
    'cape-sunrise-muesli-750g',
    'A hearty blend of rolled oats, sunflower seeds, raisins, and coconut flakes.',
    720.00, 40,
    array['muesli','seeds','dried-fruit','breakfast'],
    true
  ),
  (
    'b1c2d3e4-0004-0004-0004-000000000004',
    'a1b2c3d4-0002-0002-0002-000000000002',
    'Nut & Berry Muesli 500g',
    'nut-berry-muesli-500g',
    'Premium muesli with almonds, cashews, cranberries, and blueberries.',
    850.00, 25,
    array['muesli','nuts','berries','premium'],
    true
  ),
  (
    'b1c2d3e4-0005-0005-0005-000000000005',
    'a1b2c3d4-0003-0003-0003-000000000003',
    'Honey Granola 500g',
    'honey-granola-500g',
    'Crispy oat clusters baked with pure South African fynbos honey. Great as a topping or snack.',
    680.00, 60,
    array['granola','honey','crunchy','snack'],
    true
  ),
  (
    'b1c2d3e4-0006-0006-0006-000000000006',
    'a1b2c3d4-0003-0003-0003-000000000003',
    'Chocolate Granola 400g',
    'chocolate-granola-400g',
    'Dark cocoa and oat clusters — indulgent but wholesome.',
    720.00, 30,
    array['granola','chocolate','premium','snack'],
    true
  );

-- ── Admin user note ───────────────────────────────────────────────────────────
-- The admin user must be created through Supabase Auth dashboard or the
-- supabase CLI — not via raw SQL insert — so that auth.users gets the record
-- and the trigger fires.
--
-- Steps:
-- 1. Go to Supabase Dashboard → Authentication → Users → Add user
-- 2. Email: admin@harvestroute.co.ke  Password: HarvestAdmin2025!
-- 3. After creation, run this UPDATE to elevate the role:
--
   update public.users
   set role = 'super_admin'
   where email = 'admin@harvestroute.co.ke';
