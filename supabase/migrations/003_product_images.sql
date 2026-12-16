-- ============================================================
-- Migration 003: Seed product images
-- Run this in Supabase SQL editor after 002_rls_and_trigger.sql
-- Uses public Unsplash images — no auth required, no bucket needed
-- ============================================================

update public.products set image_url =
  'https://images.unsplash.com/photo-1600336153113-d66c1d0f4e1b?w=800&q=80'
where slug = 'classic-rolled-oats-1kg';

update public.products set image_url =
  'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=800&q=80'
where slug = 'steel-cut-oats-500g';

update public.products set image_url =
  'https://images.unsplash.com/photo-1555243896-c709bfa0b564?w=800&q=80'
where slug = 'cape-sunrise-muesli-750g';

update public.products set image_url =
  'https://images.unsplash.com/photo-1627485937980-221c88ac04f9?w=800&q=80'
where slug = 'nut-berry-muesli-500g';

update public.products set image_url =
  'https://images.unsplash.com/photo-1615361200141-f45040f367be?w=800&q=80'
where slug = 'honey-granola-500g';

update public.products set image_url =
  'https://images.unsplash.com/photo-1493770348161-369560ae357d?w=800&q=80'
where slug = 'chocolate-granola-400g';
