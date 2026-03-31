# Elevate Basketball Coaching

Production-oriented MVP for a basketball camp business using Next.js App Router, JavaScript, Supabase, Tailwind CSS, and Stripe.

## Architecture overview

- `Next.js App Router`: public pages, admin pages, and route handlers
- `Supabase Auth`: admin sign-in with role-based access through `profiles.role`
- `Supabase Postgres`: camps, bookings, profiles, availability view, and booking/payment SQL functions
- `Supabase Storage`: optional camp image uploads via the `camp-images` bucket
- `Stripe Checkout`: secure hosted payment flow
- `Stripe webhooks`: authoritative payment confirmation and booking status updates

## Folder structure

```text
app/
  admin/
  api/
  booking/
  camps/
components/
lib/
public/
supabase/
```

## Core flows

### Auth flow

- Admin users are created in Supabase Auth.
- A trigger creates a `profiles` row for each auth user.
- Admin access is granted by setting `profiles.role = 'admin'`.
- `/admin/login` uses Supabase Auth email/password sign-in.
- Admin pages call `requireAdmin()` server-side before rendering.

### Booking flow

- Public user opens a camp detail page.
- User completes the booking form.
- `POST /api/bookings/checkout` validates the payload, reserves a temporary slot in Postgres, and creates a Stripe Checkout session.
- Stripe redirects back to success or cancelled pages.
- `POST /api/stripe/webhook` confirms the booking only after verified payment.

### Payment flow

- Stripe Checkout handles card collection.
- The webhook updates `payment_status`, `booking_status`, Stripe identifiers, and paid amount.
- Capacity is enforced through SQL functions, not client-side state.

## Setup instructions

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and set:

- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`

### 3. Configure Supabase

Run the SQL in [supabase/schema.sql](/Users/nickfearon/Desktop/Elevate/supabase/schema.sql) in the Supabase SQL editor.

Then create an admin user:

1. In Supabase Auth, create a user with email and password.
2. Run:

```sql
update public.profiles
set role = 'admin'
where email = 'your-admin-email@example.com';
```

### 4. Configure Stripe webhook

Forward Stripe events locally:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Use the reported signing secret as `STRIPE_WEBHOOK_SECRET`.

### 5. Run locally

```bash
npm run dev
```

## Deployment notes

- Deploy to Vercel or another Next.js-compatible host.
- Set all environment variables in the deployment platform.
- In Stripe, point the production webhook to `/api/stripe/webhook`.
- In Supabase Auth, set the site URL and redirect URLs to your live domain.

## Assumptions

- Public users do not create accounts.
- Admin users are managed in Supabase Auth, not through public self-signup.
- Email confirmation is not implemented in this pass.
- Camp images are optional and stored in a public Supabase Storage bucket.
