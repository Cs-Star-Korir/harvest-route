# Deliverable 1 — Project Title & Requirements Analysis

**Unit:** Software Engineering
**Academic Year:** 2025 / 2026
**Submission Stage:** Deliverable 1 — Planning / Requirements Analysis Phase

---

## i. Project Title

**Harvest Route**

---

## ii. Brief Description

Harvest Route is a web-based marketplace for a Kenyan business that imports and sells premium cereal products sourced from South Africa. The system has two sides: a customer-facing storefront and an owner-facing admin panel, both backed by the same database.

Customers can browse and search the product catalogue, add items to a cart, place an order with a delivery address, and pay via M-Pesa. The system confirms every payment with the M-Pesa Daraja API on the server side before marking an order as paid — no order is ever marked paid unless the payment is genuinely verified.

The admin panel lets the proprietor (owner) add, edit, and remove products, adjust stock levels, and update the status of customer orders (Pending → Dispatched → Delivered) without any developer involvement. Every admin action is automatically recorded in an audit log showing who did what and when. A sales report page with the company logo, date range filter, and revenue summary can be printed directly from the browser.

The system is deployed live on Vercel from the first week and is designed to be usable on a mobile phone, which is the primary device for Kenyan shoppers.

---

## iii. Team Members and Tasks Assigned

> **Note to lecturer:** This project is being developed by a solo student (circumstances have left me as the sole active member of the original group). I am handling all roles — database design, storefront, admin panel, payments, and documentation — and I am aware this is ambitious. I have scoped the system to a focused MVP that covers all required deliverables. I am happy to discuss this arrangement if needed.

| Member           | Role                                                     | Deliverable Responsibility                                                                                                          |
| ---------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Tonybrian (solo) | Full-stack developer, database designer, project manager | All deliverables — database schema, E-R diagram, flowchart, use case diagram, class diagram, UI mockups, system build, user manual |

---

## iv. Functional Requirements

### FR1 — Accounts and Access Levels

A visitor can register for a customer account and log in using an email address and password. A logged-in customer can log out and reset a forgotten password via email. Customers and admins see entirely different areas of the system. A customer cannot access the admin panel by any means, including by typing a URL directly into the browser. An admin can access the admin panel and all its features; a customer cannot.

**Done when:** A registered customer can log in, view the storefront, and is automatically redirected away from any admin URL. An admin can log in and reach the dashboard. A super admin can create and disable admin accounts.

---

### FR2 — Browse and Search

A customer can browse cereal products organized by category (e.g. oats, muesli, granola) and can search the catalogue by product name or keyword. Searching for "oat" returns only products whose name or tags match that keyword, with each result showing the product price and current stock status.

**Done when:** The catalogue page displays products grouped by category. A keyword search filters results in real time or on submit. Searching "oat" shows only matching products. Products marked out of stock are visibly flagged.

---

### FR3 — Cart and Checkout

A customer can add one or more products to a shopping cart, change item quantities, and remove items. During checkout the customer provides a delivery address and reviews an order summary before confirming. On confirmation, the order is saved to the database with status *Pending*, the ordered items are recorded, and the stock count for each product is decremented accordingly.

**Done when:** A customer completes the checkout flow and an order record exists in the database with the correct items, totals, and status *Pending*. The product stock count has decreased by the ordered quantity.

---

### FR4 — M-Pesa Payment

A customer can pay for a confirmed order using M-Pesa. The system sends an STK Push request to the customer's phone via the M-Pesa Daraja API. The customer approves the payment on their phone. The Daraja API sends a callback to the server; the server verifies that the callback indicates a successful payment (`ResultCode = 0`) and only then updates the order status to *Paid*. A failed or cancelled payment leaves the order as *Pending* — no order is ever incorrectly marked paid.

**Done when:** In the sandbox environment, initiating payment triggers a simulated STK Push, the callback is received and verified server-side, and the order status in the database changes to *Paid*. A simulated failed payment leaves the order as *Pending*.

---

### FR5 — Admin Management

An admin can add a new product (with name, description, price, stock quantity, category, and image), edit any of those fields on an existing product, and delete a product. An admin can update the status of any customer order. Every admin action — including every product add, edit, delete, and every order status change — is automatically written to an audit log recording the admin's identity, the action taken, and the timestamp. A super admin can create new admin accounts and disable existing ones.

**Done when:** An admin adds a product and it immediately appears in the customer storefront. The admin edits the price and the customer sees the new price. The audit log contains a row for each of those actions. A customer finds that a deleted product is no longer listed. The admin updates an order status and the new status is visible to the customer.

---

## v. Non-Functional Requirements

### NFR1 —   Security

All customer passwords are stored in the database as hashed values — never as plain text. All database queries use parameterized statements (via the Supabase client library) to prevent SQL injection. Access levels are enforced on the server for every request — a customer cannot bypass the storefront by crafting a direct API call. Secret keys (database credentials, M-Pesa API keys) exist only in server-side environment variables and are never committed to the source code repository. Two-factor authentication (TOTP) is available for admin accounts.

**Done when:** The passwords column in the database contains only hashed values. A customer who manually calls an admin API endpoint receives an authorization error. The repository commit history contains no API keys or database passwords. An admin account can be enrolled in TOTP 2FA.

---

### NFR2 — Usability

The admin panel is designed to be usable by the proprietor, who has no technical background. Forms display clear, field-level error messages when input is invalid. Short help text appears where the required format may not be obvious. A person seeing the admin panel for the first time should be able to add a new product — including uploading an image — within two minutes, without assistance.

**Done when:** The proprietor (or a test user with no prior exposure) completes the "add product" task in under two minutes without guidance. All forms display readable error messages when submitted with invalid data.

---

### NFR3 — Mobile Performance

The customer-facing pages (home, catalogue, checkout) are designed and tested for mobile-first display and load in approximately three seconds on a typical Kenyan mobile connection. The layout is responsive and fully usable on a 375 px wide screen without horizontal scrolling.

**Done when:** Lighthouse mobile audit scores above 70 on performance for the home, catalogue, and checkout pages. The layout renders correctly at 375 px viewport width on all key pages.

---

*Submitted by: Tonybrian — Solo developer, Harvest Route*
