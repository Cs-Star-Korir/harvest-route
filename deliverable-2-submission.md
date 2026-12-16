# Harvest Route — Deliverable 2
## Diagrams, Database Schema, and UI Mockups

**Project:** Harvest Route — Premium Cereal Marketplace
**Student:** Brian (solo)
**Date:** January 2025
**Course:** Software Engineering 2025/2026

---

## Contents

1. Entity-Relationship (E-R) Diagram
2. Database Schema Document
3. Main Transaction Flowchart
4. Use Case Diagram
5. Class Diagram
6. UI Mockups (11 screens)

---

## 1. Entity-Relationship Diagram

The system uses 7 database tables. The diagram below shows all entities, their primary keys, foreign key relationships, and cardinalities.

**Tables:** `users`, `addresses`, `categories`, `products`, `orders`, `order_items`, `audit_logs`

**Key relationships:**
- One user can have many addresses and many orders
- One category contains many products
- One order has one or more order items
- Each order item references one product
- Admin actions produce audit log entries

*(See `bob_md_files/subtask-2-diagrams.md` Section 1 for the rendered Mermaid E-R diagram)*

---

## 2. Database Schema Document

### `users` table
Extends Supabase auth.users. Populated automatically by the `handle_new_user()` trigger on first registration.

| Column | Type | Key | Constraint | Notes |
|---|---|---|---|---|
| `id` | `uuid` | PK | NOT NULL | Mirrors `auth.users.id` |
| `email` | `text` | UK | NOT NULL, UNIQUE | Same as auth email |
| `full_name` | `text` | | NOT NULL | |
| `phone` | `text` | | NOT NULL | Used for M-Pesa STK Push |
| `role` | `text` | | NOT NULL, default `'customer'` | Enum: `customer`, `admin`, `super_admin` |
| `created_at` | `timestamptz` | | NOT NULL, default `now()` | |

---

### `addresses` table

| Column | Type | Key | Constraint | Notes |
|---|---|---|---|---|
| `id` | `uuid` | PK | NOT NULL | `gen_random_uuid()` |
| `user_id` | `uuid` | FK → `users.id` | NOT NULL, ON DELETE CASCADE | |
| `label` | `text` | | NOT NULL | e.g. "Home", "Office" |
| `street` | `text` | | NOT NULL | |
| `city` | `text` | | NOT NULL | |
| `county` | `text` | | NOT NULL | |
| `is_default` | `bool` | | NOT NULL, default `false` | |

---

### `categories` table

| Column | Type | Key | Constraint | Notes |
|---|---|---|---|---|
| `id` | `uuid` | PK | NOT NULL | `gen_random_uuid()` |
| `name` | `text` | UK | NOT NULL, UNIQUE | |
| `slug` | `text` | UK | NOT NULL, UNIQUE | URL-safe identifier |
| `description` | `text` | | | |
| `image_url` | `text` | | | Supabase Storage URL |

---

### `products` table

| Column | Type | Key | Constraint | Notes |
|---|---|---|---|---|
| `id` | `uuid` | PK | NOT NULL | `gen_random_uuid()` |
| `category_id` | `uuid` | FK → `categories.id` | NOT NULL | |
| `name` | `text` | | NOT NULL | |
| `slug` | `text` | UK | NOT NULL, UNIQUE | |
| `description` | `text` | | | |
| `price` | `numeric(10,2)` | | NOT NULL, CHECK > 0 | |
| `stock_count` | `int` | | NOT NULL, default `0`, CHECK ≥ 0 | Decremented on order |
| `image_url` | `text` | | | Supabase Storage URL |
| `tags` | `text[]` | | | Keyword search array |
| `is_active` | `bool` | | NOT NULL, default `true` | Soft-delete flag |
| `created_at` | `timestamptz` | | NOT NULL, default `now()` | |

---

### `orders` table

| Column | Type | Key | Constraint | Notes |
|---|---|---|---|---|
| `id` | `uuid` | PK | NOT NULL | `gen_random_uuid()` |
| `user_id` | `uuid` | FK → `users.id` | NOT NULL | |
| `address_id` | `uuid` | FK → `addresses.id` | NOT NULL | Snapshot at time of order |
| `status` | `text` | | NOT NULL, default `'pending'` | Enum: `pending`, `paid`, `dispatched`, `delivered`, `cancelled` |
| `total_amount` | `numeric(10,2)` | | NOT NULL | Sum of all order items |
| `mpesa_checkout_request_id` | `text` | | | Set on STK Push initiation |
| `mpesa_receipt_number` | `text` | | | Set on successful callback |
| `created_at` | `timestamptz` | | NOT NULL, default `now()` | |
| `paid_at` | `timestamptz` | | | Set when status → `paid` |

---

### `order_items` table

| Column | Type | Key | Constraint | Notes |
|---|---|---|---|---|
| `id` | `uuid` | PK | NOT NULL | `gen_random_uuid()` |
| `order_id` | `uuid` | FK → `orders.id` | NOT NULL, ON DELETE CASCADE | |
| `product_id` | `uuid` | FK → `products.id` | NOT NULL | |
| `quantity` | `int` | | NOT NULL, CHECK > 0 | |
| `unit_price` | `numeric(10,2)` | | NOT NULL | Price snapshot at purchase |

---

### `audit_logs` table

| Column | Type | Key | Constraint | Notes |
|---|---|---|---|---|
| `id` | `uuid` | PK | NOT NULL | `gen_random_uuid()` |
| `admin_id` | `uuid` | FK → `users.id` | NOT NULL | The admin who performed the action |
| `action` | `text` | | NOT NULL | e.g. `PRODUCT_UPDATED`, `ORDER_STATUS_CHANGED` |
| `entity_type` | `text` | | NOT NULL | e.g. `product`, `order`, `user` |
| `entity_id` | `uuid` | | | ID of the affected record |
| `details` | `jsonb` | | | Before/after snapshot of changed values |
| `created_at` | `timestamptz` | | NOT NULL, default `now()` | |

---

### Row Level Security (RLS) Policy Summary

All tables have RLS enabled. Policies are summarized below:

| Table | Customer can read | Customer can write | Admin (service role) |
|---|---|---|---|
| `users` | Own row only | Own row (name, phone only) | All rows |
| `addresses` | Own rows only | Own rows only | All rows |
| `products` | Active products only | None | All rows |
| `categories` | All rows | None | All rows |
| `orders` | Own rows only | None (server action creates) | All rows |
| `order_items` | Own orders only | None (server action creates) | All rows |
| `audit_logs` | None | None | Insert only |

---

## 3. Main Transaction Flowchart

The flowchart shows the complete path from a customer having items in their cart through to a confirmed paid order. The M-Pesa Daraja callback is the critical server-side verification step.

**Key steps:**
1. Customer fills delivery address form and clicks Place Order
2. Server action verifies stock, creates order (status = Pending), decrements stock
3. Customer enters phone number and clicks Pay with M-Pesa
4. Server calls Daraja STK Push API — customer receives phone prompt
5. Customer enters M-Pesa PIN on their phone
6. Daraja sends POST callback to `/api/mpesa/callback`
7. Server validates callback, checks `ResultCode === 0`
8. If success → order status = Paid, receipt number saved
9. If failure/timeout → order remains Pending

*(See `bob_md_files/subtask-2-diagrams.md` Section 3 for the rendered Mermaid flowchart)*

---

## 4. Use Case Diagram

**Actors:**

| Actor | Description |
|---|---|
| Customer | Registered buyer who browses, orders, and pays |
| Admin | Business staff who manage products and orders |
| Super Admin | Owner-level admin who also manages admin accounts |
| Daraja API | External M-Pesa system that sends payment callbacks |

**Use cases by actor:**

**Customer:** Register, Login/Logout, Reset password, Browse catalogue, Search products, View product detail, Manage cart, Checkout, Pay via M-Pesa, View order history

**Admin:** Login/Logout, Manage products (Add/Edit/Delete), Upload images, Manage orders (Update status), View audit log, View/print sales report, Enroll 2FA

**Super Admin:** All Admin use cases + Manage admin accounts (Create/Disable)

*(See `bob_md_files/subtask-2-diagrams.md` Section 4 for the rendered Mermaid use case diagram)*

---

## 5. Class Diagram

7 domain classes, each mapping directly to a database table.

**Classes:** `User`, `Address`, `Category`, `Product`, `Order`, `OrderItem`, `AuditLog`

**Key methods:**
- `Product.decrementStock(qty)` — called on order creation, enforces stock ≥ 0
- `Product.updatePrice(newPrice)` — admin action, triggers audit log entry
- `Order.markPaid(receiptNumber)` — called by callback handler on verified payment
- `Order.updateStatus(status)` — admin action for dispatch/delivery tracking
- `AuditLog.create(adminId, action, entityType, entityId, details)` — factory method called on every admin mutation

*(See `bob_md_files/subtask-2-diagrams.md` Section 5 for the rendered Mermaid class diagram)*

---

## 6. UI Mockups

All mockups are mobile-first (375px base width). 11 screens designed.

| # | Screen | Who sees it |
|---|---|---|
| 1 | Home / Catalogue landing | Customer |
| 2 | Catalogue / Search | Customer |
| 3 | Product detail | Customer |
| 4 | Cart | Customer |
| 5 | Checkout | Customer |
| 6 | M-Pesa payment (3 states: waiting, success, fail) | Customer |
| 7 | Customer order history | Customer |
| 8 | Admin dashboard | Admin |
| 9 | Admin product management + Add/Edit form | Admin |
| 10 | Admin order management + status update | Admin |
| 11 | Sales report (printable layout) | Admin |

*(See `bob_md_files/subtask-2-diagrams.md` Sections 6.1–6.11 for the full ASCII wireframes. Recreate in Balsamiq or Figma for the final submission PDF.)*

---

## Design Decisions Documented

### Why 7 tables?

The minimum normalized structure to capture every entity in scope:
- `users` + `addresses` → separate because one user can have multiple delivery addresses
- `categories` + `products` → 1:many, categories are reusable
- `orders` + `order_items` → classic order header/line split; price is snapshotted per line to handle future price changes
- `audit_logs` → standalone table because it is append-only and must not be editable

### Why `unit_price` is stored on `order_items`

If the product price changes after an order is placed, the historical order total must remain correct. The `unit_price` column captures the price at the moment of purchase. The `products.price` column holds only the current price.

### Why `status` is text, not an enum type

PostgreSQL enums are difficult to extend without migrations. Using a `text` column with a `CHECK` constraint gives the same validation while remaining easy to add new statuses (e.g. `refunded`) in a future migration without downtime.

### Why `addresses` is a separate table, not columns on `orders`

A customer can have multiple saved addresses and re-use them across orders. The `address_id` FK on `orders` points to the address used for that specific order — creating an implicit historical snapshot. If the customer later edits their address, old order records still reference the original address row (unless cascade delete removes it, which the business logic prevents).

---

## Submission Checklist

- [x] E-R Diagram — 7 tables, all PKs, FKs, cardinalities
- [x] Database Schema — every column, every type, every constraint
- [x] Main Transaction Flowchart — 9 steps, M-Pesa callback path explicit
- [x] Use Case Diagram — 3 actors + Daraja, all use cases
- [x] Class Diagram — 7 classes, key methods on each
- [x] UI Mockups — 11 screens, mobile-first, all required screens covered
- [x] Sequence Diagrams — 4 MVP flows (see Section 7 in `bob_md_files/subtask-2-diagrams.md`)
- [ ] Recreate ASCII mockups in Balsamiq/Figma for visual polish *(before final print)*
- [ ] Export all Mermaid diagrams as images for PDF version *(before final print)*
- [ ] Submit to lecturer

---

*Harvest Route — Deliverable 2 | Brian | January 2025*
