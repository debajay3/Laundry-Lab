# Laundry Lab Pickup Billing System — Specifications

## 1. Product Overview

Laundry Lab needs a lightweight internal web application for pickup-based billing.

The delivery person should be able to visit a customer, enter the quantity of garments being collected, select the service type, generate an invoice automatically, and send the invoice to the customer through WhatsApp.

This is not a full customer-facing e-commerce platform. The first version should focus on operational accuracy, fast pickup entry, and invoice generation.

---

## 2. Core Problem

Laundry pickup billing is usually error-prone when item counts, service types, and pricing are handled manually. The system must reduce manual calculation, prevent pricing mistakes, and give the customer an instant invoice after pickup.

---

## 3. Primary Users

### 3.1 Admin

The admin manages business setup, rate cards, orders, delivery staff, customers, and invoices.

### 3.2 Delivery Person

The delivery person picks up clothes from the customer and enters the item count during pickup.

### 3.3 Customer

The customer receives an invoice through WhatsApp and can view the invoice through a public invoice link.

---

## 4. MVP Scope

### Included in MVP

- Admin login
- Delivery person login
- Customer management
- Rate card management
- Pickup order creation
- Delivery pickup entry
- Automatic price calculation
- Invoice generation
- Public invoice page
- WhatsApp share button with prefilled message
- PDF invoice download
- Order status tracking
- Payment status tracking
- Basic dashboard/reporting

### Excluded from MVP

- Native mobile app
- Customer app
- Automatic WhatsApp Business API sending
- Online payment gateway
- Subscription plans
- Loyalty points
- Expense accounting
- Advanced CRM/campaigns
- Inventory management

---

## 5. Recommended Tech Direction

Suggested stack:

- Frontend/app: Next.js / React
- Styling: Tailwind CSS
- Hosting: Vercel
- Database: Supabase PostgreSQL
- Authentication: Custom email/password auth using app users table, bcrypt password hashing, and session cookies
- Roles: `ADMIN`, `DELIVERY`
- PDF generation: Server-side invoice PDF generation, only if simple and stable for MVP
- WhatsApp sharing: `https://wa.me/` deep link in MVP

Environment variables:

- `DATABASE_URL`
- `NEXT_PUBLIC_APP_URL`
- `SESSION_SECRET`
- `WHATSAPP_BUSINESS_NAME`, optional future use

Do not build a native mobile app for the first version.
Do not use phone/OTP login in MVP.
Do not add file upload infrastructure in MVP.

---

## 6. Main User Flows

## 6.1 Admin Creates Rate Card

1. Admin logs in.
2. Admin goes to Rate Card.
3. Admin adds garment category.
4. Admin selects service type.
5. Admin enters rate.
6. Admin saves the rate.
7. Rate becomes available in delivery pickup screen.

Example rate card:

| Item | Service | Rate |
|---|---|---:|
| Shirt | Wash & Fold | 15 |
| Shirt | Wash & Iron | 25 |
| Pant | Wash & Iron | 35 |
| Saree | Dry Clean | 180 |
| Suit | Dry Clean | 250 |
| Shoes | Cleaning | 199 |

---

## 6.2 Admin Creates Pickup Order

1. Admin logs in.
2. Admin creates or selects a customer.
3. Admin enters pickup address.
4. Admin selects pickup date/time.
5. Admin assigns delivery person.
6. Order status becomes `PICKUP_PENDING`.
7. Delivery person can see the order in their pickup list.

---

## 6.3 Delivery Person Completes Pickup Billing

1. Delivery person logs in.
2. Delivery person sees assigned pickups.
3. Delivery person taps `Start Pickup`.
4. Delivery person adds garment items.
5. For each item, delivery person selects:
   - Item type
   - Service type
   - Quantity
6. System automatically calculates line amount.
7. Delivery person adds optional delivery charge, discount, expected delivery date, and notes.
8. System calculates total payable.
9. Delivery person taps `Generate Invoice`.
10. System creates invoice number and invoice page.
11. Delivery person taps `Send on WhatsApp`.
12. WhatsApp opens with a prefilled message and invoice link.
13. Delivery person sends the invoice manually.
14. Order status becomes `PICKED_UP`.

---

## 6.4 Customer Views Invoice

1. Customer receives WhatsApp message.
2. Customer opens invoice link.
3. Customer sees Laundry Lab business details, item breakup, total amount, payment status, and expected delivery date.

---

## 7. Roles and Permissions

## 7.1 Admin Permissions

Admin can:

- Manage customers
- Manage delivery persons
- Manage rate card
- Create pickup orders
- Assign delivery persons
- View all orders
- Edit order details before invoice generation
- View invoices
- Download invoices
- Update payment status
- Update order status
- Manage business invoice details

## 7.2 Delivery Person Permissions

Delivery person can:

- View assigned pickups only
- Start pickup
- Add item quantities
- Generate invoice
- Send invoice using WhatsApp share
- Mark pickup completed
- Add pickup notes

Delivery person cannot:

- Edit rate card
- Override prices
- Delete invoices
- View all business orders
- Change business settings

---

## 8. Order Statuses

Use the following order statuses:

- `PICKUP_PENDING`
- `PICKUP_STARTED`
- `PICKED_UP`
- `IN_PROCESS`
- `READY_FOR_DELIVERY`
- `OUT_FOR_DELIVERY`
- `DELIVERED`
- `CANCELLED`

---

## 9. Payment Statuses

Use the following payment statuses:

- `PAY_ON_DELIVERY`
- `UNPAID`
- `PARTIALLY_PAID`
- `PAID`
- `CANCELLED`

For MVP, default payment status should be `PAY_ON_DELIVERY`.

---

## 10. Order Number and Invoice Number Format

Use separate human-readable sequential formats.

Order number format:

```txt
ORD-000001
ORD-000002
ORD-000003
```

Invoice number format:

```txt
LL-000001
LL-000002
LL-000003
```

Order numbers and invoice numbers must be generated by the system.
UUIDs should remain internal and should not be shown in the main UI.
Invoice number must be generated only once and must not change after invoice creation.

---

## 11. Pricing Rules

### 11.1 Line Item Calculation

```txt
Line Amount = Quantity × Rate
```

### 11.2 Total Calculation

```txt
Subtotal = Sum of all line item amounts
Total Payable = Subtotal + Delivery Charge - Discount
```

### 11.3 Validation Rules

- Quantity must be greater than 0.
- Rate should come from the rate card.
- Delivery person should not manually edit rate.
- Discount cannot be greater than subtotal + delivery charge.
- Total payable cannot be negative.
- Invoice cannot be generated without at least one item.
- Customer phone number is required for WhatsApp sharing.

---

## 12. Invoice Content

Invoice page and PDF should include:

### Business Header

- Laundry Lab logo/name. In MVP, logo should be stored as an optional logo URL only. Do not build file upload for logo in v1.
- Business tagline: `Laundry & Dry Cleaning`
- Business phone number
- Business address
- GSTIN, if available

### Invoice Details

- Invoice number
- Invoice date
- Order ID
- Pickup date
- Expected delivery date
- Payment status

### Customer Details

- Customer name
- Customer phone number
- Pickup address

### Item Table

Columns:

- Item
- Service
- Quantity
- Rate
- Amount

### Billing Summary

- Subtotal
- Delivery charge
- Discount
- Total payable

### Footer

```txt
Thank you for choosing Laundry Lab.
Please keep this invoice for delivery verification.
```

---

## 13. WhatsApp Message

Use a WhatsApp deep link for MVP.

Message template:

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

The app should generate a URL like:

```txt
https://wa.me/{{phone_number}}?text={{encoded_message}}
```

Phone number should be stored in international format where possible, for example:

```txt
+919876543210
```

---

## 14. Key Screens

## 14.1 Login Screen

Fields:

- Email
- Password

CTA:

- `Login`

---

## 14.2 Admin Dashboard

Cards:

- Today's pickups
- Picked up orders
- Pending deliveries
- Today's revenue
- Unpaid invoices

Primary actions:

- `Create Pickup Order`
- `Manage Rate Card`

---

## 14.3 Rate Card Screen

Table columns:

- Item
- Service
- Rate
- Status
- Actions

Actions:

- Add rate
- Edit rate
- Deactivate rate

Service type should use a fixed enum in MVP.

Initial service types:

- `Wash & Fold`
- `Wash & Iron`
- `Steam Iron`
- `Dry Clean`
- `Shoe Cleaning`

Admin can create item categories and rates against these service types.
Do not allow free-text service types in v1.

---

## 14.4 Customers Screen

Table columns:

- Customer name
- Phone number
- Address
- Total orders
- Last order date

Actions:

- Add customer
- Edit customer
- Create pickup order

---

## 14.5 Create Pickup Order Screen

Fields:

- Customer
- Phone number
- Pickup address
- Pickup date/time
- Assigned delivery person
- Notes

CTA:

- `Create Pickup Order`

---

## 14.6 Delivery Pickup List Screen

Cards should show:

- Customer name
- Phone number
- Address
- Pickup time
- Status

CTA:

- `Start Pickup`

---

## 14.7 Pickup Entry Screen

Sections:

- Customer details
- Item entry list
- Charges
- Expected delivery date
- Notes
- Total payable

Item row fields:

- Item selector
- Service selector
- Quantity stepper
- Rate display
- Amount display

Actions:

- `Add Item`
- `Generate Invoice`

---

## 14.8 Invoice Generated Screen

Show:

- Invoice number
- Total payable
- Payment status
- Invoice link

Actions:

- `Send on WhatsApp`
- `Download PDF`
- `Mark Pickup Completed`

---

## 14.9 Public Invoice Page

Public page accessed by invoice link.

Should be read-only.

Should show:

- Business details
- Invoice details
- Customer details
- Item table
- Total payable
- Payment status
- Expected delivery date

---

## 15. Database Schema

## 15.1 users

```sql
id UUID PRIMARY KEY
name TEXT NOT NULL
email TEXT UNIQUE NOT NULL
phone TEXT
password_hash TEXT NOT NULL
role TEXT NOT NULL -- ADMIN, DELIVERY
is_active BOOLEAN DEFAULT true
created_at TIMESTAMP DEFAULT now()
updated_at TIMESTAMP DEFAULT now()
```

## 15.2 customers

```sql
id UUID PRIMARY KEY
name TEXT NOT NULL
phone TEXT NOT NULL
address TEXT NOT NULL
landmark TEXT
notes TEXT
created_at TIMESTAMP DEFAULT now()
updated_at TIMESTAMP DEFAULT now()
```

## 15.3 rate_cards

```sql
id UUID PRIMARY KEY
item_name TEXT NOT NULL
service_type TEXT NOT NULL -- fixed enum in app: Wash & Fold, Wash & Iron, Steam Iron, Dry Clean, Shoe Cleaning
rate NUMERIC(10,2) NOT NULL
is_active BOOLEAN DEFAULT true
created_at TIMESTAMP DEFAULT now()
updated_at TIMESTAMP DEFAULT now()
```

## 15.4 orders

```sql
id UUID PRIMARY KEY
order_number TEXT UNIQUE NOT NULL
customer_id UUID NOT NULL REFERENCES customers(id)
assigned_delivery_user_id UUID REFERENCES users(id)
pickup_address TEXT NOT NULL
pickup_scheduled_at TIMESTAMP
pickup_completed_at TIMESTAMP
expected_delivery_date DATE
status TEXT NOT NULL DEFAULT 'PICKUP_PENDING'
payment_status TEXT NOT NULL DEFAULT 'PAY_ON_DELIVERY'
subtotal NUMERIC(10,2) DEFAULT 0
delivery_charge NUMERIC(10,2) DEFAULT 0
discount NUMERIC(10,2) DEFAULT 0
total_amount NUMERIC(10,2) DEFAULT 0
notes TEXT
created_at TIMESTAMP DEFAULT now()
updated_at TIMESTAMP DEFAULT now()
```

## 15.5 order_items

```sql
id UUID PRIMARY KEY
order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE
rate_card_id UUID REFERENCES rate_cards(id)
item_name TEXT NOT NULL
service_type TEXT NOT NULL
quantity INTEGER NOT NULL
rate NUMERIC(10,2) NOT NULL
amount NUMERIC(10,2) NOT NULL
created_at TIMESTAMP DEFAULT now()
updated_at TIMESTAMP DEFAULT now()
```

## 15.6 invoices

```sql
id UUID PRIMARY KEY
invoice_number TEXT UNIQUE NOT NULL
order_id UUID UNIQUE NOT NULL REFERENCES orders(id)
invoice_date DATE NOT NULL
invoice_url TEXT
pdf_url TEXT
subtotal NUMERIC(10,2) NOT NULL
delivery_charge NUMERIC(10,2) DEFAULT 0
discount NUMERIC(10,2) DEFAULT 0
total_amount NUMERIC(10,2) NOT NULL
created_at TIMESTAMP DEFAULT now()
updated_at TIMESTAMP DEFAULT now()
```

## 15.7 business_settings

```sql
id UUID PRIMARY KEY
business_name TEXT NOT NULL DEFAULT 'Laundry Lab'
tagline TEXT DEFAULT 'Laundry & Dry Cleaning'
phone TEXT
whatsapp_number TEXT
address TEXT
gstin TEXT
logo_url TEXT
invoice_footer TEXT DEFAULT 'Thank you for choosing Laundry Lab. Please keep this invoice for delivery verification.'
default_payment_status TEXT DEFAULT 'PAY_ON_DELIVERY'
created_at TIMESTAMP DEFAULT now()
updated_at TIMESTAMP DEFAULT now()
```

---

## 16. API Requirements

## 16.1 Authentication

- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

Login must use email and password only in MVP.
Do not implement phone login or OTP login in v1.

## 16.2 Customers

- `GET /api/customers`
- `POST /api/customers`
- `GET /api/customers/:id`
- `PUT /api/customers/:id`

## 16.3 Rate Cards

- `GET /api/rate-cards`
- `POST /api/rate-cards`
- `PUT /api/rate-cards/:id`
- `PATCH /api/rate-cards/:id/deactivate`

## 16.4 Orders

- `GET /api/orders`
- `POST /api/orders`
- `GET /api/orders/:id`
- `PUT /api/orders/:id`
- `PATCH /api/orders/:id/status`
- `GET /api/delivery/orders`

## 16.5 Pickup Billing

- `POST /api/orders/:id/items`
- `PUT /api/orders/:id/items/:itemId`
- `DELETE /api/orders/:id/items/:itemId`
- `POST /api/orders/:id/calculate`
- `POST /api/orders/:id/generate-invoice`

## 16.6 Invoices

- `GET /api/invoices/:invoiceNumber`
- `GET /api/invoices/:invoiceNumber/pdf`
- `GET /invoice/:invoiceNumber` public invoice page

## 16.7 Business Settings

- `GET /api/business-settings`
- `PUT /api/business-settings`

---

## 17. UI/UX Requirements

### General

- Must be mobile-first.
- Delivery screens must work comfortably on small Android phones.
- Use large touch targets.
- Keep pickup entry fast and simple.
- Avoid unnecessary forms.
- Use clean default laundry-style branding.
- Primary color: `#0F766E`.
- Primary dark: `#115E59`.
- Background: `#F8FAFC`.
- Card: `#FFFFFF`.
- Border: `#E2E8F0`.
- Text: `#0F172A`.
- Muted text: `#64748B`.
- Success: `#16A34A`.
- Warning: `#F59E0B`.
- Error: `#DC2626`.

### Pickup Entry UX

- Use `+` and `-` quantity buttons.
- Common items should be easy to access.
- Total should update instantly.
- Rate should be displayed but not editable by delivery person.
- Generate Invoice button should remain disabled until at least one valid item exists.

### Error Prevention

- Confirm before generating invoice.
- Warn if customer phone number is missing.
- Warn if expected delivery date is missing.
- Prevent duplicate invoice generation for same order.

---

## 18. Security Requirements

- Passwords must be hashed.
- Use bcrypt for password hashing.
- Use session cookies for authentication.
- Public invoice page should expose invoice data only, not internal admin data.
- Delivery person should only access assigned orders.
- Admin-only APIs must be protected by role checks.
- Invoice numbers should not reveal database IDs.
- Validate all server-side calculations. Do not trust frontend totals.

---

## 19. Acceptance Criteria

The MVP is complete when:

1. Admin can create customers.
2. Admin can create and edit rate cards.
3. Admin can create pickup orders.
4. Admin can assign delivery persons.
5. Delivery person can view assigned pickups.
6. Delivery person can enter garment quantities.
7. System calculates total automatically.
8. System generates invoice number.
9. Customer invoice page opens through a public link.
10. Delivery person can open WhatsApp with prefilled invoice message.
11. Invoice can be downloaded as PDF.
12. Admin can view all orders and invoices.
13. Payment status can be updated.
14. Delivery person cannot edit prices manually.
15. Duplicate invoice generation is prevented.
16. Login uses email/password only.
17. Default payment status for new orders is `PAY_ON_DELIVERY`.
18. Order number is shown as `ORD-000001` format.
19. Invoice number is shown as `LL-000001` format.
20. Service type uses the fixed MVP enum.
21. Logo is handled through optional logo URL only, not file upload.

---

## 20. Future Enhancements

Do not build these in MVP unless explicitly required.

- Automatic WhatsApp Business API integration
- Razorpay/UPI payment link
- Customer login
- Recurring pickup subscriptions
- Loyalty points
- Staff commission tracking
- Expense management
- Advanced reports
- Barcode/QR tagging for garments
- SMS fallback
- Multi-branch support

---

## 21. Development Seed Data

Use the following seed data for local development.

### Admin User

```txt
Name: Laundry Lab Admin
Email: admin@laundrylab.local
Password: Admin@123
Role: ADMIN
```

### Delivery User

```txt
Name: Delivery Staff
Email: delivery@laundrylab.local
Password: Delivery@123
Role: DELIVERY
```

### Business Settings

```txt
Business name: Laundry Lab
Tagline: Laundry & Dry Cleaning
Phone: +91 90000 00000
WhatsApp: +91 90000 00000
Address: Usha Bazar, Agartala, Tripura
GSTIN: blank
Invoice footer: Thank you for choosing Laundry Lab. Please keep this invoice for delivery verification.
Default payment status: PAY_ON_DELIVERY
```

---

## 22. MVP Execution Priority

Build this as a practical MVP, not an enterprise system.

Priority order:

1. Reliable order billing
2. Fast pickup entry
3. Clean invoice sharing
4. Simple admin control

Build scope for first execution:

- Project setup
- Database schema
- Seed data
- Auth
- Admin dashboard
- Rate card management
- Customer management
- Order creation
- Delivery pickup flow
- Auto billing
- Invoice page
- WhatsApp share link
- PDF download only if simple and stable

Avoid in MVP:

- Native mobile app
- Complex permissions
- Customer login
- Payment gateway
- WhatsApp API automation
- File uploads
- Subscription plans
- Loyalty points
- Advanced analytics dashboards
