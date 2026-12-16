# Sub-Task 2 — Diagrams Reference

All diagrams produced for Deliverable 2. Each section maps 1-to-1 to a required artifact.
Copy these into your submission document or screenshot them for the PDF.

---

## 1 — Entity-Relationship Diagram

7 tables · 6 relationships · all PKs and FKs shown.

```mermaid
erDiagram
    USERS {
        uuid id PK
        text email UK
        text full_name
        text phone
        text role
        timestamptz created_at
    }

    ADDRESSES {
        uuid id PK
        uuid user_id FK
        text label
        text street
        text city
        text county
        bool is_default
    }

    CATEGORIES {
        uuid id PK
        text name UK
        text slug UK
        text description
        text image_url
    }

    PRODUCTS {
        uuid id PK
        uuid category_id FK
        text name
        text slug UK
        text description
        numeric price
        int stock_count
        text image_url
        text[] tags
        bool is_active
        timestamptz created_at
    }

    ORDERS {
        uuid id PK
        uuid user_id FK
        uuid address_id FK
        text status
        numeric total_amount
        text mpesa_checkout_request_id
        text mpesa_receipt_number
        timestamptz created_at
        timestamptz paid_at
    }

    ORDER_ITEMS {
        uuid id PK
        uuid order_id FK
        uuid product_id FK
        int quantity
        numeric unit_price
    }

    AUDIT_LOGS {
        uuid id PK
        uuid admin_id FK
        text action
        text entity_type
        uuid entity_id
        jsonb details
        timestamptz created_at
    }

    USERS ||--o{ ADDRESSES : "has"
    USERS ||--o{ ORDERS : "places"
    USERS ||--o{ AUDIT_LOGS : "generates"
    ADDRESSES ||--o{ ORDERS : "used in"
    CATEGORIES ||--o{ PRODUCTS : "contains"
    ORDERS ||--|{ ORDER_ITEMS : "has"
    PRODUCTS ||--o{ ORDER_ITEMS : "included in"
```

---

## 2 — Database Schema Document

### Table: `users`

> Extends Supabase `auth.users`. Populated by trigger `handle_new_user()` on first sign-up.

| Column         | Type            | Constraints                      | Notes                                          |
| -------------- | --------------- | -------------------------------- | ---------------------------------------------- |
| `id`         | `uuid`        | PK, default `auth.uid()`       | Mirrors `auth.users.id`                      |
| `email`      | `text`        | NOT NULL, UNIQUE                 | Same as auth email                             |
| `full_name`  | `text`        | NOT NULL                         |                                                |
| `phone`      | `text`        | NOT NULL                         | Used for M-Pesa STK Push                       |
| `role`       | `text`        | NOT NULL, default `'customer'` | Enum: `customer`, `admin`, `super_admin` |
| `created_at` | `timestamptz` | NOT NULL, default `now()`      |                                                |

---

### Table: `addresses`

| Column         | Type     | Constraints                                     | Notes                 |
| -------------- | -------- | ----------------------------------------------- | --------------------- |
| `id`         | `uuid` | PK, default `gen_random_uuid()`               |                       |
| `user_id`    | `uuid` | NOT NULL, FK → `users.id`, ON DELETE CASCADE |                       |
| `label`      | `text` | NOT NULL                                        | e.g. "Home", "Office" |
| `street`     | `text` | NOT NULL                                        |                       |
| `city`       | `text` | NOT NULL                                        |                       |
| `county`     | `text` | NOT NULL                                        |                       |
| `is_default` | `bool` | NOT NULL, default `false`                     |                       |

---

### Table: `categories`

| Column          | Type     | Constraints                       | Notes                |
| --------------- | -------- | --------------------------------- | -------------------- |
| `id`          | `uuid` | PK, default `gen_random_uuid()` |                      |
| `name`        | `text` | NOT NULL, UNIQUE                  |                      |
| `slug`        | `text` | NOT NULL, UNIQUE                  | URL-safe identifier  |
| `description` | `text` |                                   |                      |
| `image_url`   | `text` |                                   | Supabase Storage URL |

---

### Table: `products`

| Column          | Type              | Constraints                         | Notes                 |
| --------------- | ----------------- | ----------------------------------- | --------------------- |
| `id`          | `uuid`          | PK, default `gen_random_uuid()`   |                       |
| `category_id` | `uuid`          | NOT NULL, FK → `categories.id`   |                       |
| `name`        | `text`          | NOT NULL                            |                       |
| `slug`        | `text`          | NOT NULL, UNIQUE                    |                       |
| `description` | `text`          |                                     |                       |
| `price`       | `numeric(10,2)` | NOT NULL, CHECK > 0                 |                       |
| `stock_count` | `int`           | NOT NULL, default `0`, CHECK ≥ 0 |                       |
| `image_url`   | `text`          |                                     | Supabase Storage URL  |
| `tags`        | `text[]`        |                                     | Searchable keywords   |
| `is_active`   | `bool`          | NOT NULL, default `true`          | Hide without deleting |
| `created_at`  | `timestamptz`   | NOT NULL, default `now()`         |                       |

---

### Table: `orders`

| Column                        | Type              | Constraints                       | Notes                                                                     |
| ----------------------------- | ----------------- | --------------------------------- | ------------------------------------------------------------------------- |
| `id`                        | `uuid`          | PK, default `gen_random_uuid()` |                                                                           |
| `user_id`                   | `uuid`          | NOT NULL, FK → `users.id`      |                                                                           |
| `address_id`                | `uuid`          | NOT NULL, FK → `addresses.id`  | Snapshot at time of order                                                 |
| `status`                    | `text`          | NOT NULL, default `'pending'`   | Enum: `pending`, `paid`, `dispatched`, `delivered`, `cancelled` |
| `total_amount`              | `numeric(10,2)` | NOT NULL                          |                                                                           |
| `mpesa_checkout_request_id` | `text`          |                                   | Set on STK Push initiation                                                |
| `mpesa_receipt_number`      | `text`          |                                   | Set on successful callback                                                |
| `created_at`                | `timestamptz`   | NOT NULL, default `now()`       |                                                                           |
| `paid_at`                   | `timestamptz`   |                                   | Set when status → `paid`                                               |

---

### Table: `order_items`

| Column         | Type              | Constraints                                      | Notes                     |
| -------------- | ----------------- | ------------------------------------------------ | ------------------------- |
| `id`         | `uuid`          | PK, default `gen_random_uuid()`                |                           |
| `order_id`   | `uuid`          | NOT NULL, FK → `orders.id`, ON DELETE CASCADE |                           |
| `product_id` | `uuid`          | NOT NULL, FK → `products.id`                  |                           |
| `quantity`   | `int`           | NOT NULL, CHECK > 0                              |                           |
| `unit_price` | `numeric(10,2)` | NOT NULL                                         | Snapshot at time of order |

---

### Table: `audit_logs`

| Column          | Type            | Constraints                       | Notes                                              |
| --------------- | --------------- | --------------------------------- | -------------------------------------------------- |
| `id`          | `uuid`        | PK, default `gen_random_uuid()` |                                                    |
| `admin_id`    | `uuid`        | NOT NULL, FK → `users.id`      |                                                    |
| `action`      | `text`        | NOT NULL                          | e.g. `PRODUCT_UPDATED`, `ORDER_STATUS_CHANGED` |
| `entity_type` | `text`        | NOT NULL                          | e.g. `product`, `order`, `user`              |
| `entity_id`   | `uuid`        |                                   | ID of the affected record                          |
| `details`     | `jsonb`       |                                   | Before/after snapshot                              |
| `created_at`  | `timestamptz` | NOT NULL, default `now()`       |                                                    |

---

### Row Level Security Summary

| Table           | Customer reads       | Customer writes       | Admin reads | Admin writes (service role) |
| --------------- | -------------------- | --------------------- | ----------- | --------------------------- |
| `users`       | Own row only         | Own row (name, phone) | All rows    | All rows                    |
| `addresses`   | Own rows only        | Own rows only         | All rows    | All rows                    |
| `products`    | Active products      | None                  | All rows    | All rows                    |
| `categories`  | All rows             | None                  | All rows    | All rows                    |
| `orders`      | Own rows only        | None (server action)  | All rows    | All rows                    |
| `order_items` | Own (via order join) | None (server action)  | All rows    | All rows                    |
| `audit_logs`  | None                 | None                  | All rows    | Insert only                 |

---

## 3 — Main Transaction Flowchart

The complete M-Pesa order flow from cart to paid confirmation.

```mermaid
flowchart TD
    A([Customer: Cart ready]) --> B[Go to Checkout page]
    B --> C[Fill delivery address form]
    C --> D{Address valid?\nZod check}
    D -- No --> C
    D -- Yes --> E[Click Place Order]
    E --> F[Server Action: createOrder\nVerify stock → Insert orders row status=pending\nInsert order_items → Decrement stock_count]
    F --> G{Stock OK?}
    G -- No --> H([Show: out of stock error])
    G -- Yes --> I[Order saved as Pending\nRedirect to payment page]
    I --> J[Customer enters phone number\nClicks Pay with M-Pesa]
    J --> K[API route /api/mpesa/initiate\nFetch Daraja access token\nCall STK Push endpoint\nSave CheckoutRequestID on order row]
    K --> L{Daraja accepted\nthe request?}
    L -- No --> M([Show: payment initiation failed\nOrder remains Pending])
    L -- Yes --> N[Customer sees prompt\non their phone]
    N --> O{Customer action\non phone}
    O -- Enters PIN & confirms --> P[Daraja sends POST to\n/api/mpesa/callback]
    O -- Cancels / times out --> Q[Daraja sends failure\ncallback]
    P --> R[Callback handler:\nValidate request\nCheck ResultCode === 0\nMatch via CheckoutRequestID]
    R --> S{ResultCode = 0?}
    S -- Yes --> T[Update orders.status = paid\nSave mpesa_receipt_number\nSet paid_at = now]
    S -- No --> U[Log failure\nOrder remains Pending]
    T --> V([Customer sees: Payment confirmed!\nOrder #XYZ is being prepared])
    Q --> U
    U --> W([Customer sees: Payment failed\nTry again or contact support])
```

---

## 4 — Use Case Diagram

```mermaid
graph TB
    subgraph System["Harvest Route System"]
        UC1[Register account]
        UC2[Login / Logout]
        UC3[Reset password by email]
        UC4[Browse product catalogue]
        UC5[Search products by keyword]
        UC6[View product detail]
        UC7[Add to cart / Manage cart]
        UC8[Checkout with delivery address]
        UC9[Pay via M-Pesa STK Push]
        UC10[View own order history]
        UC11[Manage products\nAdd / Edit / Delete]
        UC12[Upload product images]
        UC13[Manage orders\nUpdate status]
        UC14[View audit log]
        UC15[View and print sales report]
        UC16[Manage admin accounts\nCreate / Disable]
        UC17[Enroll 2FA TOTP]
    end

    Customer(["👤 Customer"])
    Admin(["🔧 Admin"])
    SuperAdmin(["🔑 Super Admin"])
    Daraja(["💳 Daraja API"])

    Customer --> UC1
    Customer --> UC2
    Customer --> UC3
    Customer --> UC4
    Customer --> UC5
    Customer --> UC6
    Customer --> UC7
    Customer --> UC8
    Customer --> UC9
    Customer --> UC10

    Admin --> UC2
    Admin --> UC11
    Admin --> UC12
    Admin --> UC13
    Admin --> UC14
    Admin --> UC15
    Admin --> UC17

    SuperAdmin --> UC2
    SuperAdmin --> UC11
    SuperAdmin --> UC12
    SuperAdmin --> UC13
    SuperAdmin --> UC14
    SuperAdmin --> UC15
    SuperAdmin --> UC16
    SuperAdmin --> UC17

    Daraja --> UC9
```

---

## 5 — Class Diagram

7 domain classes matching the 7 database tables, with key attributes and methods.

```mermaid
classDiagram
    class User {
        +UUID id
        +String email
        +String fullName
        +String phone
        +UserRole role
        +DateTime createdAt
        +getOrders() Order[]
        +getAddresses() Address[]
    }

    class Address {
        +UUID id
        +UUID userId
        +String label
        +String street
        +String city
        +String county
        +Boolean isDefault
        +setAsDefault() void
    }

    class Category {
        +UUID id
        +String name
        +String slug
        +String description
        +String imageUrl
        +getActiveProducts() Product[]
    }

    class Product {
        +UUID id
        +UUID categoryId
        +String name
        +String slug
        +String description
        +Decimal price
        +Integer stockCount
        +String imageUrl
        +String[] tags
        +Boolean isActive
        +DateTime createdAt
        +isInStock() Boolean
        +decrementStock(qty: int) void
        +updatePrice(newPrice: Decimal) void
        +deactivate() void
    }

    class Order {
        +UUID id
        +UUID userId
        +UUID addressId
        +OrderStatus status
        +Decimal totalAmount
        +String mpesaCheckoutRequestId
        +String mpesaReceiptNumber
        +DateTime createdAt
        +DateTime paidAt
        +markPaid(receiptNumber: String) void
        +updateStatus(status: OrderStatus) void
        +getItems() OrderItem[]
    }

    class OrderItem {
        +UUID id
        +UUID orderId
        +UUID productId
        +Integer quantity
        +Decimal unitPrice
        +getLineTotal() Decimal
    }

    class AuditLog {
        +UUID id
        +UUID adminId
        +String action
        +String entityType
        +UUID entityId
        +JSON details
        +DateTime createdAt
        +create(adminId, action, entityType, entityId, details) AuditLog
    }

    User "1" --> "0..*" Address : has
    User "1" --> "0..*" Order : places
    User "1" --> "0..*" AuditLog : generates
    Address "1" --> "0..*" Order : used in
    Category "1" --> "0..*" Product : contains
    Order "1" --> "1..*" OrderItem : has
    Product "1" --> "0..*" OrderItem : included in
```

---

## 6 — UI Mockups

> These are text-based wireframes. For the academic submission, recreate them in Balsamiq, Wireframesketcher, Figma, or draw them by hand and scan. The layout and content described here is the spec — every element listed must appear on the screen.

---

### Screen 1 — Home / Catalogue Landing Page (Mobile 375px)

```
┌─────────────────────────────┐
│  🌾 Harvest Route      [☰] │  ← Nav: logo left, hamburger right
├─────────────────────────────┤
│                             │
│   PREMIUM CEREALS           │
│   Delivered to your door    │
│                             │
│   [Shop Now]                │  ← Hero CTA button
│                             │
├─────────────────────────────┤
│  Categories                 │
│  ┌────────┐  ┌────────┐    │
│  │Oats    │  │Muesli  │    │  ← 2-column category grid
│  │ 🌾     │  │ 🥣     │    │
│  └────────┘  └────────┘    │
│  ┌────────┐  ┌────────┐    │
│  │Granola │  │Mixed   │    │
│  │ 🍫     │  │ 🥜     │    │
│  └────────┘  └────────┘    │
├─────────────────────────────┤
│  Featured Products          │
│  ┌─────────────────────┐   │
│  │ [product image]     │   │  ← Product card
│  │ Scottish Rolled Oats│   │
│  │ KES 850             │   │
│  │ [Add to Cart]       │   │
│  └─────────────────────┘   │
│  ┌─────────────────────┐   │
│  │ [product image]     │   │
│  │ Luxury Muesli Mix   │   │
│  │ KES 1,200           │   │
│  │ [Add to Cart]       │   │
│  └─────────────────────┘   │
└─────────────────────────────┘
```

---

### Screen 2 — Catalogue / Search Page

```
┌─────────────────────────────┐
│  🌾 Harvest Route  [Cart 2]│
├─────────────────────────────┤
│  🔍 [Search products...   ]│  ← Search bar full width
├─────────────────────────────┤
│  Filter by category:        │
│  [All] [Oats] [Muesli] [+] │  ← Scrollable chips
├─────────────────────────────┤
│  12 products found          │
│  ┌──────────┐ ┌──────────┐ │
│  │[img]     │ │[img]     │ │
│  │Rolled Oat│ │Muesli Mix│ │
│  │KES 850   │ │KES 1,200 │ │
│  │[Add]     │ │[Add]     │ │
│  └──────────┘ └──────────┘ │
│  ┌──────────┐ ┌──────────┐ │
│  │[img]     │ │[img]     │ │
│  │Granola   │ │Bran Flake│ │
│  │KES 950   │ │KES 700   │ │
│  │[Add]     │ │[Add]     │ │
│  └──────────┘ └──────────┘ │
└─────────────────────────────┘
```

---

### Screen 3 — Product Detail Page

```
┌─────────────────────────────┐
│  ← Back to catalogue        │
├─────────────────────────────┤
│  [Product Image — full      │
│   width, 16:9 ratio]        │
├─────────────────────────────┤
│  Scottish Rolled Oats 1kg   │
│  KES 850                    │
│                             │
│  Category: Oats             │
│  In stock: 24 units         │
│                             │
│  Premium oats imported      │
│  directly from Scotland...  │
│                             │
│  Tags: #oats #premium       │
│        #gluten-free         │
│                             │
│  Qty: [−] 1 [+]            │
│                             │
│  [Add to Cart]              │
└─────────────────────────────┘
```

---

### Screen 4 — Cart

```
┌─────────────────────────────┐
│  ← Continue shopping        │
│  Your Cart (2 items)        │
├─────────────────────────────┤
│  ┌─────────────────────┐   │
│  │[img] Rolled Oats    │   │
│  │      KES 850        │   │
│  │      Qty: [−]2[+]  │   │  ← Inline qty controls
│  │      Subtotal: 1,700│   │
│  │               [🗑]  │   │  ← Remove button
│  └─────────────────────┘   │
│  ┌─────────────────────┐   │
│  │[img] Muesli Mix     │   │
│  │      KES 1,200      │   │
│  │      Qty: [−]1[+]  │   │
│  │      Subtotal: 1,200│   │
│  │               [🗑]  │   │
│  └─────────────────────┘   │
├─────────────────────────────┤
│  Order Total: KES 2,900     │
│                             │
│  [Proceed to Checkout]      │
└─────────────────────────────┘
```

---

### Screen 5 — Checkout Page

```
┌─────────────────────────────┐
│  Checkout                   │
├─────────────────────────────┤
│  Delivery Address           │
│  ┌─────────────────────┐   │
│  │ Label:  [Home      ]│   │
│  │ Street: [          ]│   │
│  │ City:   [          ]│   │
│  │ County: [          ]│   │
│  └─────────────────────┘   │
│  [ ] Save as default        │
├─────────────────────────────┤
│  Order Summary              │
│  Rolled Oats x2  KES 1,700  │
│  Muesli Mix  x1  KES 1,200  │
│  ─────────────────────────  │
│  Total           KES 2,900  │
├─────────────────────────────┤
│  [Place Order →]            │  ← Saves order as Pending
└─────────────────────────────┘
```

---

### Screen 6 — M-Pesa Payment Screen

```
┌─────────────────────────────┐
│  Pay for Order #HR-001      │
│  Amount: KES 2,900          │
├─────────────────────────────┤
│  📱 M-Pesa Payment          │
│                             │
│  Phone number               │
│  [+254 _____________]       │
│                             │
│  [Pay KES 2,900]            │
├─────────────────────────────┤
│  ⏳ Waiting for payment...  │  ← State after button clicked
│                             │
│  Check your phone for the   │
│  M-Pesa prompt and enter    │
│  your PIN to confirm.       │
│                             │
│  [Cancel]                   │
├─────────────────────────────┤
│  ✅ Payment confirmed!      │  ← State after success
│  Receipt: QHX123ABC         │
│  Your order is confirmed.   │
│                             │
│  [View My Orders]           │
└─────────────────────────────┘
```

---

### Screen 7 — Customer Order History

```
┌─────────────────────────────┐
│  My Orders                  │
├─────────────────────────────┤
│  ┌─────────────────────┐   │
│  │ Order #HR-003       │   │
│  │ 14 Jan 2025         │   │
│  │ KES 2,900           │   │
│  │ Status: ✅ Paid     │   │
│  │ [View Details]      │   │
│  └─────────────────────┘   │
│  ┌─────────────────────┐   │
│  │ Order #HR-002       │   │
│  │ 10 Jan 2025         │   │
│  │ KES 1,700           │   │
│  │ Status: 🚚 Dispatched│  │
│  │ [View Details]      │   │
│  └─────────────────────┘   │
│  ┌─────────────────────┐   │
│  │ Order #HR-001       │   │
│  │ 3 Jan 2025          │   │
│  │ KES 850             │   │
│  │ Status: ✅ Delivered│   │
│  │ [View Details]      │   │
│  └─────────────────────┘   │
└─────────────────────────────┘
```

---

### Screen 8 — Admin Dashboard

```
┌─────────────────────────────────────────┐
│  🌾 Harvest Route — Admin               │
│  ───────────────────────────────────────│
│  [Dashboard] [Products] [Orders]        │
│  [Reports]   [Audit Log] [Users]        │
├─────────────────────────────────────────┤
│  Today's Summary                        │
│  ┌──────────┐ ┌──────────┐ ┌────────┐  │
│  │ Orders   │ │ Revenue  │ │ Low    │  │
│  │   12     │ │KES 34,800│ │ Stock  │  │
│  │ today    │ │  today   │ │   3    │  │
│  └──────────┘ └──────────┘ └────────┘  │
├─────────────────────────────────────────┤
│  ⚠️  Low Stock Alert                   │
│  • Scottish Oats 1kg — 2 units left     │
│  • Muesli Deluxe — 1 unit left          │
│  • Bran Flakes 500g — 3 units left      │
├─────────────────────────────────────────┤
│  Recent Orders                          │
│  #HR-012  Jane K.  KES 2,900  Paid      │
│  #HR-011  John M.  KES 1,700  Pending   │
│  #HR-010  Alice W. KES 850    Dispatched│
│                            [View All]   │
└─────────────────────────────────────────┘
```

---

### Screen 9 — Admin Product Management

```
┌─────────────────────────────────────────┐
│  Products                 [+ Add New]   │
├─────────────────────────────────────────┤
│  🔍 [Search products...]               │
├─────────────────────────────────────────┤
│  Name           │Price  │Stock│ Actions │
│  ───────────────┼───────┼─────┼─────── │
│  Scottish Oats  │ 850   │  24 │[✏️][🗑]│
│  Muesli Deluxe  │1,200  │   1 │[✏️][🗑]│
│  Granola Crunch │  950  │  15 │[✏️][🗑]│
│  Bran Flakes    │  700  │   3 │[✏️][🗑]│
│  Corn Flakes    │  600  │  30 │[✏️][🗑]│
├─────────────────────────────────────────┤
│  ← Prev  Page 1 of 2  Next →           │
└─────────────────────────────────────────┘

── Add / Edit Product Form ──────────────────
│  Product Name:  [                       ] │
│  Category:      [▼ Select category      ] │
│  Price (KES):   [                       ] │
│  Stock count:   [                       ] │
│  Description:   [                       ] │
│                 [                       ] │
│  Image:         [📁 Choose file         ] │
│                 [preview here]            │
│  Tags:          [oats, premium, ...     ] │
│  Active:        [✓]                       │
│                                           │
│  [Cancel]              [Save Product]     │
─────────────────────────────────────────────
```

---

### Screen 10 — Admin Order Management

```
┌─────────────────────────────────────────┐
│  Orders                                 │
│  Filter: [All ▼] [Pending] [Paid] [+]  │
├─────────────────────────────────────────┤
│  #     │ Customer │ Total  │ Status │ ↕ │
│  ──────┼──────────┼────────┼────────┼───│
│  HR-012│ Jane K.  │ 2,900  │ Paid   │[▼]│
│  HR-011│ John M.  │ 1,700  │Pending │[▼]│
│  HR-010│ Alice W. │   850  │Dispatched[▼]│
│  HR-009│ Bob N.   │ 4,100  │Delivered[▼]│
├─────────────────────────────────────────┤
│  Status dropdown for HR-011:            │
│  • Pending  ✓                           │
│  • Paid                                 │
│  • Dispatched  ←── select this         │
│  • Delivered                            │
│  • Cancelled                            │
└─────────────────────────────────────────┘
```

---

### Screen 11 — Sales Report Page (Printable)

```
┌─────────────────────────────────────────┐
│  [🌾 Harvest Route Logo]                │
│  SALES REPORT                           │
│  Generated: 15 January 2025             │
├─────────────────────────────────────────┤
│  Date range: [01 Jan 2025] to [15 Jan 2025] [Generate] │
├─────────────────────────────────────────┤
│  SUMMARY                                │
│  Total Orders:   47                     │
│  Total Revenue:  KES 134,650            │
│  Avg Order Value: KES 2,865             │
├─────────────────────────────────────────┤
│  TOP PRODUCTS BY REVENUE                │
│  Product           │ Units │ Revenue    │
│  ──────────────────┼───────┼──────────  │
│  Scottish Oats 1kg │  38   │ KES 32,300 │
│  Muesli Deluxe     │  22   │ KES 26,400 │
│  Granola Crunch    │  19   │ KES 18,050 │
├─────────────────────────────────────────┤
│  ALL ORDERS                             │
│  Date   │ Order  │ Customer │ Amount    │
│  Jan 15 │ HR-047 │ Jane K.  │ 2,900     │
│  Jan 15 │ HR-046 │ Paul M.  │ 1,700     │
│  ...    │ ...    │ ...      │ ...       │
├─────────────────────────────────────────┤
│  [🖨 Print Report]                      │
└─────────────────────────────────────────┘
```

---

## 7 — Sequence Diagrams

Four MVP flows. Actors follow the same naming used in the Use Case diagram (Section 4).

---

### SD1 — User Registration

**Scope:** A new visitor creates a customer account. Supabase Auth stores the credential; a database trigger automatically creates the matching `users` row with role `customer`.

```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant Browser
    participant NextJS as Next.js Server
    participant SupaAuth as Supabase Auth
    participant DB as Supabase DB

    Customer->>Browser: Fill registration form\n(name, email, phone, password)
    Browser->>Browser: Zod client-side validation
    Browser->>NextJS: POST /auth/register\n{name, email, phone, password}
    NextJS->>NextJS: Zod server-side validation
    NextJS->>SupaAuth: signUp(email, password)
    SupaAuth-->>NextJS: {user.id, session}
    NextJS->>DB: INSERT users\n(id, email, full_name, phone, role='customer')
    Note over DB: handle_new_user() trigger\nalso fires automatically
    DB-->>NextJS: users row created
    NextJS-->>Browser: Redirect → /catalog
    Browser-->>Customer: Logged-in storefront
```

---

### SD2 — Customer Checkout & Order Creation

**Scope:** Customer confirms cart and places an order. Stock is verified and decremented server-side. Order is saved with status `pending` before payment is initiated.

```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant Browser
    participant NextJS as Next.js Server
    participant DB as Supabase DB

    Customer->>Browser: Review cart, fill delivery address,\nclick "Place Order"
    Browser->>NextJS: Server Action: createOrder\n{cartItems, addressId}
    NextJS->>DB: SELECT stock_count\nFOR EACH product in cart
    DB-->>NextJS: stock counts

    alt Any item out of stock
        NextJS-->>Browser: Error: "X is out of stock"
        Browser-->>Customer: Show stock error
    else All items in stock
        NextJS->>DB: INSERT orders\n(user_id, address_id, total, status='pending')
        DB-->>NextJS: order.id
        NextJS->>DB: INSERT order_items\n(order_id, product_id, qty, unit_price)\nFOR EACH cart item
        NextJS->>DB: UPDATE products\nSET stock_count = stock_count - qty\nFOR EACH cart item
        DB-->>NextJS: OK
        NextJS-->>Browser: Redirect → /checkout/pay?orderId=…
        Browser-->>Customer: M-Pesa payment screen
    end
```

---

### SD3 — M-Pesa STK Push Payment

**Scope:** Customer pays for a pending order. The STK Push is initiated server-side; Daraja calls the callback endpoint; the server verifies the result before changing order status.

```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant Browser
    participant NextJS as Next.js Server
    participant Daraja as M-Pesa Daraja API
    participant DB as Supabase DB

    Customer->>Browser: Enter phone number,\nclick "Pay with M-Pesa"
    Browser->>NextJS: POST /api/mpesa/initiate\n{orderId, phone, amount}
    NextJS->>Daraja: STK Push request\n(shortcode, phone, amount, callbackURL)
    Daraja-->>NextJS: {CheckoutRequestID}
    NextJS->>DB: UPDATE orders SET\nmpesa_checkout_request_id = CheckoutRequestID
    NextJS-->>Browser: {CheckoutRequestID, status:'pending'}
    Browser-->>Customer: "Check your phone for M-Pesa prompt"

    Note over Customer,Daraja: Customer sees STK Push on phone

    alt Customer approves payment
        Customer->>Daraja: Enter M-Pesa PIN on phone
        Daraja->>NextJS: POST /api/mpesa/callback\n{ResultCode:0, MpesaReceiptNumber, CheckoutRequestID}
        NextJS->>DB: SELECT order WHERE\nmpesa_checkout_request_id = CheckoutRequestID
        DB-->>NextJS: order row
        NextJS->>DB: UPDATE orders SET\nstatus='paid', mpesa_receipt_number=…, paid_at=now()
        DB-->>NextJS: OK
        NextJS-->>Daraja: HTTP 200
        Browser->>NextJS: Poll order status
        NextJS-->>Browser: status='paid'
        Browser-->>Customer: "Payment confirmed ✓\nOrder #XXXX"
    else Customer cancels or timeout
        Daraja->>NextJS: POST /api/mpesa/callback\n{ResultCode:1032 (cancelled)}
        NextJS->>DB: Order remains status='pending'\n(no update)
        NextJS-->>Daraja: HTTP 200
        Browser->>NextJS: Poll order status
        NextJS-->>Browser: status='pending'
        Browser-->>Customer: "Payment failed — try again"
    end
```

---

### SD4 — Admin Updates Order Status (with Audit Log)

**Scope:** Admin changes an order from `paid` to `dispatched`. The service role bypasses RLS; every mutation is recorded in `audit_logs`.

```mermaid
sequenceDiagram
    autonumber
    actor Admin
    participant Browser
    participant NextJS as Next.js Server
    participant DB as Supabase DB

    Admin->>Browser: Open Orders page,\nselect order, choose "Dispatched"
    Browser->>NextJS: Server Action: updateOrderStatus\n{orderId, newStatus:'dispatched'}
    NextJS->>NextJS: Verify session role === 'admin'\nor 'super_admin'

    alt Unauthorized (role = customer)
        NextJS-->>Browser: 403 Forbidden
        Browser-->>Admin: Access denied
    else Authorized
        NextJS->>DB: UPDATE orders\nSET status='dispatched'\nWHERE id=orderId
        DB-->>NextJS: OK
        NextJS->>DB: INSERT audit_logs\n(admin_id, action='ORDER_STATUS_CHANGED',\nentity_type='order', entity_id=orderId,\ndetails={from:'paid', to:'dispatched'})
        DB-->>NextJS: OK
        NextJS-->>Browser: {success: true, newStatus:'dispatched'}
        Browser-->>Admin: Order row updates in UI
    end
```

---

## Status

- [X] E-R Diagram
- [X] Database Schema Document
- [X] Main Transaction Flowchart
- [X] Use Case Diagram
- [X] Class Diagram
- [X] UI Mockups (11 screens)
- [X] Sequence Diagrams (4 flows: Registration, Checkout, M-Pesa Payment, Admin Order Update)
- [ ] Deliverable 2 submission document compiled → see `deliverable-2-submission.md`
