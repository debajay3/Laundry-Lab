# Laundry Lab Pickup Billing System — TODO

## Phase 0 — Project Setup

- [ ] Create project repository
- [ ] Set up Next.js app
- [ ] Set up Tailwind CSS
- [ ] Set up database connection
- [ ] Choose database provider: PostgreSQL or Supabase
- [ ] Set up environment variables
- [ ] Add base folder structure
- [ ] Add linting and formatting
- [ ] Add basic layout shell
- [ ] Add responsive mobile-first UI foundation

---

## Phase 1 — Database and Models

- [ ] Create `users` table
- [ ] Create `customers` table
- [ ] Create `rate_cards` table
- [ ] Create `orders` table
- [ ] Create `order_items` table
- [ ] Create `invoices` table
- [ ] Create `business_settings` table
- [ ] Add database migrations
- [ ] Add seed admin user
- [ ] Add seed delivery user
- [ ] Add seed business settings for Laundry Lab
- [ ] Add seed rate card items

Seed rate card examples:

- [ ] Shirt — Wash & Fold — ₹15
- [ ] Shirt — Wash & Iron — ₹25
- [ ] Pant — Wash & Iron — ₹35
- [ ] T-shirt — Wash & Fold — ₹15
- [ ] Saree — Dry Clean — ₹180
- [ ] Suit — Dry Clean — ₹250
- [ ] Shoes — Cleaning — ₹199

---

## Phase 2 — Authentication and Roles

- [ ] Build login screen
- [ ] Build logout functionality
- [ ] Add session handling
- [ ] Add password hashing
- [ ] Add role-based access control
- [ ] Restrict admin pages to admin users
- [ ] Restrict delivery pages to delivery users
- [ ] Add `/api/auth/login`
- [ ] Add `/api/auth/logout`
- [ ] Add `/api/auth/me`
- [ ] Redirect user based on role after login

---

## Phase 3 — Admin Layout

- [ ] Create admin sidebar/navigation
- [ ] Create admin dashboard page
- [ ] Add dashboard cards
- [ ] Show today's pickups count
- [ ] Show picked up orders count
- [ ] Show pending deliveries count
- [ ] Show today's revenue
- [ ] Show unpaid invoices count
- [ ] Add quick action: Create Pickup Order
- [ ] Add quick action: Manage Rate Card

---

## Phase 4 — Business Settings

- [ ] Create business settings page
- [ ] Add business name field
- [ ] Add tagline field
- [ ] Add phone number field
- [ ] Add address field
- [ ] Add GSTIN field
- [ ] Add logo upload field or logo URL field
- [ ] Add invoice footer field
- [ ] Add save business settings API
- [ ] Use business settings in invoice page
- [ ] Use business settings in PDF invoice

---

## Phase 5 — Rate Card Management

- [ ] Create rate card list page
- [ ] Add rate card table
- [ ] Add columns: Item, Service, Rate, Status, Actions
- [ ] Add create rate card modal/page
- [ ] Add edit rate card modal/page
- [ ] Add deactivate rate card action
- [ ] Add validation: item name required
- [ ] Add validation: service type required
- [ ] Add validation: rate must be greater than zero
- [ ] Add API: `GET /api/rate-cards`
- [ ] Add API: `POST /api/rate-cards`
- [ ] Add API: `PUT /api/rate-cards/:id`
- [ ] Add API: `PATCH /api/rate-cards/:id/deactivate`
- [ ] Prevent inactive rate cards from appearing in pickup entry

---

## Phase 6 — Customer Management

- [ ] Create customers list page
- [ ] Add customers table
- [ ] Add columns: Name, Phone, Address, Total Orders, Last Order Date
- [ ] Add customer search
- [ ] Add create customer form
- [ ] Add edit customer form
- [ ] Add validation: name required
- [ ] Add validation: phone number required
- [ ] Add validation: address required
- [ ] Add API: `GET /api/customers`
- [ ] Add API: `POST /api/customers`
- [ ] Add API: `GET /api/customers/:id`
- [ ] Add API: `PUT /api/customers/:id`
- [ ] Add action: Create Pickup Order from customer row

---

## Phase 7 — Delivery Person Management

- [ ] Create delivery users list page
- [ ] Add create delivery user form
- [ ] Add edit delivery user form
- [ ] Add activate/deactivate delivery user action
- [ ] Ensure delivery users can only access assigned orders
- [ ] Show delivery user selector in pickup order creation

---

## Phase 8 — Pickup Order Creation

- [ ] Create pickup order page
- [ ] Add customer selector
- [ ] Allow creating a new customer during order creation
- [ ] Add phone number field
- [ ] Add pickup address field
- [ ] Add pickup date/time field
- [ ] Add assigned delivery person field
- [ ] Add notes field
- [ ] Add CTA: Create Pickup Order
- [ ] Generate order number
- [ ] Save order with status `PICKUP_PENDING`
- [ ] Add API: `GET /api/orders`
- [ ] Add API: `POST /api/orders`
- [ ] Add API: `GET /api/orders/:id`
- [ ] Add API: `PUT /api/orders/:id`
- [ ] Add API: `PATCH /api/orders/:id/status`

---

## Phase 9 — Orders List and Details

- [ ] Create admin orders list page
- [ ] Add filters: status, payment status, date, delivery person
- [ ] Add order status chip
- [ ] Add payment status chip
- [ ] Add order detail page
- [ ] Show customer details
- [ ] Show pickup details
- [ ] Show assigned delivery person
- [ ] Show item details after pickup
- [ ] Show invoice details after invoice generation
- [ ] Add update payment status action
- [ ] Add update order status action

---

## Phase 10 — Delivery Pickup List

- [ ] Create delivery dashboard
- [ ] Show assigned pickup orders only
- [ ] Add pickup order cards
- [ ] Show customer name
- [ ] Show phone number
- [ ] Show pickup address
- [ ] Show pickup scheduled time
- [ ] Show status
- [ ] Add CTA: Start Pickup
- [ ] Add API: `GET /api/delivery/orders`
- [ ] Ensure delivery person cannot access unassigned orders

---

## Phase 11 — Pickup Entry Screen

- [ ] Create pickup entry page
- [ ] Show customer details at top
- [ ] Show pickup address
- [ ] Add item entry component
- [ ] Add item selector from active rate cards
- [ ] Add service selector based on selected item
- [ ] Add quantity stepper
- [ ] Show rate as read-only
- [ ] Calculate line amount automatically
- [ ] Add remove item action
- [ ] Add Add Item button
- [ ] Add delivery charge field
- [ ] Add discount field
- [ ] Add expected delivery date field
- [ ] Add special instructions field
- [ ] Show subtotal
- [ ] Show total payable
- [ ] Disable Generate Invoice until at least one valid item exists
- [ ] Validate quantity is greater than zero
- [ ] Validate discount is not greater than subtotal + delivery charge
- [ ] Validate total is not negative
- [ ] Add server-side recalculation before invoice generation

---

## Phase 12 — Invoice Generation

- [ ] Add invoice number generation logic
- [ ] Use format `LL-000001`
- [ ] Prevent duplicate invoice generation for same order
- [ ] Save order items on invoice generation
- [ ] Save subtotal
- [ ] Save delivery charge
- [ ] Save discount
- [ ] Save total amount
- [ ] Create invoice record
- [ ] Update order status to `PICKED_UP`
- [ ] Add pickup completed timestamp
- [ ] Add API: `POST /api/orders/:id/generate-invoice`
- [ ] Add invoice generated success screen
- [ ] Show invoice number
- [ ] Show total payable
- [ ] Show payment status
- [ ] Show invoice link

---

## Phase 13 — Public Invoice Page

- [ ] Create public route `/invoice/:invoiceNumber`
- [ ] Fetch invoice by invoice number
- [ ] Show Laundry Lab business details
- [ ] Show invoice number
- [ ] Show invoice date
- [ ] Show order ID/order number
- [ ] Show customer name
- [ ] Show customer phone number
- [ ] Show pickup address
- [ ] Show expected delivery date
- [ ] Show item table
- [ ] Show subtotal
- [ ] Show delivery charge
- [ ] Show discount
- [ ] Show total payable
- [ ] Show payment status
- [ ] Show footer note
- [ ] Make page mobile-friendly
- [ ] Ensure public invoice page does not expose internal IDs unnecessarily

---

## Phase 14 — WhatsApp Sharing

- [ ] Create WhatsApp message generator utility
- [ ] Encode message safely for URL
- [ ] Format phone number for WhatsApp deep link
- [ ] Generate link using `https://wa.me/{{phone}}?text={{message}}`
- [ ] Add Send on WhatsApp button on invoice generated screen
- [ ] Add Send on WhatsApp button on admin invoice detail page
- [ ] Use customer phone number as default recipient
- [ ] Show warning if phone number is missing or invalid
- [ ] Test WhatsApp link on mobile
- [ ] Test WhatsApp link on desktop

WhatsApp message:

```txt
Hi {{customer_name}}, your Laundry Lab pickup invoice has been generated.

Invoice No: {{invoice_no}}
Pickup Date: {{pickup_date}}
Expected Delivery: {{expected_delivery_date}}
Total Payable: ₹{{total_amount}}

View Invoice:
{{invoice_link}}

Thank you,
Laundry Lab
Laundry & Dry Cleaning
```

---

## Phase 15 — PDF Invoice

- [ ] Choose PDF generation approach
- [ ] Create PDF invoice template
- [ ] Include business details
- [ ] Include customer details
- [ ] Include item table
- [ ] Include billing summary
- [ ] Include footer note
- [ ] Add API: `GET /api/invoices/:invoiceNumber/pdf`
- [ ] Add Download PDF button on invoice page
- [ ] Add Download PDF button on admin invoice detail
- [ ] Test PDF layout on mobile-generated invoice data
- [ ] Test long item names
- [ ] Test many invoice items

---

## Phase 16 — Payment Status

- [ ] Add payment status update UI in admin order details
- [ ] Add payment status update UI in invoice details
- [ ] Add statuses: Unpaid, Partially Paid, Paid, Pay on Delivery, Refunded
- [ ] Store payment status on order
- [ ] Reflect payment status on invoice page
- [ ] Reflect payment status on PDF
- [ ] Add basic validation for payment status updates

---

## Phase 17 — Order Status Management

- [ ] Add order status update action for admin
- [ ] Add allowed status sequence
- [ ] Support statuses:
  - [ ] Pickup Pending
  - [ ] Pickup Started
  - [ ] Picked Up
  - [ ] In Process
  - [ ] Ready for Delivery
  - [ ] Out for Delivery
  - [ ] Delivered
  - [ ] Cancelled
- [ ] Show order status in admin order list
- [ ] Show order status in delivery pickup list
- [ ] Show order status on public invoice page

---

## Phase 18 — Validation and Edge Cases

- [ ] Prevent invoice generation without items
- [ ] Prevent invoice generation for cancelled order
- [ ] Prevent invoice generation twice for same order
- [ ] Prevent delivery person from editing rate manually
- [ ] Prevent delivery person from accessing another delivery person's order
- [ ] Prevent negative total
- [ ] Prevent invalid discount
- [ ] Handle missing customer phone number
- [ ] Handle missing expected delivery date
- [ ] Handle inactive rate card during pickup
- [ ] Handle customer changing item count before invoice generation
- [ ] Add confirmation modal before invoice generation

---

## Phase 19 — Basic Reports

- [ ] Add daily revenue card
- [ ] Add unpaid invoice count
- [ ] Add orders by status count
- [ ] Add pickups completed today
- [ ] Add basic date filter
- [ ] Add export CSV later if needed

---

## Phase 20 — Testing

- [ ] Test admin login
- [ ] Test delivery login
- [ ] Test customer creation
- [ ] Test rate card creation
- [ ] Test pickup order creation
- [ ] Test delivery assignment
- [ ] Test pickup entry with one item
- [ ] Test pickup entry with multiple items
- [ ] Test subtotal calculation
- [ ] Test delivery charge calculation
- [ ] Test discount calculation
- [ ] Test invoice generation
- [ ] Test duplicate invoice prevention
- [ ] Test public invoice page
- [ ] Test WhatsApp share link
- [ ] Test PDF download
- [ ] Test payment status update
- [ ] Test order status update
- [ ] Test delivery role restrictions
- [ ] Test admin role restrictions
- [ ] Test responsive layout on mobile

---

## Phase 21 — Deployment

- [ ] Prepare production environment variables
- [ ] Set up production database
- [ ] Run migrations on production
- [ ] Seed production admin user
- [ ] Set business settings
- [ ] Set initial rate card
- [ ] Deploy frontend/backend
- [ ] Test login on production
- [ ] Test invoice link on production
- [ ] Test WhatsApp link with production domain
- [ ] Test PDF generation on production
- [ ] Backup database setup

---

## Phase 22 — Post-MVP Enhancements

Do not start these until MVP is stable.

- [ ] Add automatic WhatsApp Business API integration
- [ ] Add Razorpay/UPI payment link
- [ ] Add customer order tracking page with OTP verification
- [ ] Add garment tagging with QR/barcode
- [ ] Add recurring pickup subscriptions
- [ ] Add loyalty points
- [ ] Add staff performance reporting
- [ ] Add expense tracking
- [ ] Add customer feedback collection
- [ ] Add multi-branch support

---

## Cursor Build Instruction

Build this system incrementally. Do not implement post-MVP features until all MVP acceptance criteria are complete.

Priority order:

1. Authentication and roles
2. Database schema
3. Rate card
4. Customer management
5. Pickup order creation
6. Delivery pickup list
7. Pickup item entry
8. Invoice generation
9. Public invoice page
10. WhatsApp share
11. PDF download
12. Payment/order status management

Core rule: prices must come from the rate card. Delivery users should only enter quantities and select services. Server-side invoice total must be recalculated before saving.
