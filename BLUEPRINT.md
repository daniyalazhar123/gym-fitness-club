# BLUEPRINT — AURA FITNESS

---

## 1. FRONTEND DESIGN

### Public Pages

| Page | Route | Description |
|------|-------|-------------|
| **Home** | `/` | Hero section with animated slides, trust badges, programs showcase, facilities preview, trainers preview, membership tiers preview, class schedule preview, testimonials carousel, CTA section, newsletter signup. All content from `src/config/demo-data.ts`. |
| **About** | `/about` | Brand story, mission, values, and the "why" behind AURA FITNESS. Static content page. |
| **Programs** | `/programs` | Grid of training programs (Strength Foundations, Powerbuilding, Functional Performance, Metabolic Conditioning, Mobility Restoration, Group Strength). Each card links to a detail view. Filterable by category and difficulty. |
| **Trainers** | `/trainers` | Profile cards for all coaches (Marcus Rodriguez, Sarah Chen, James Mitchell, Elena Vargas) with photos, certifications, specializations, and experience. Links to individual trainer pages. |
| **Classes** | `/classes` | Weekly class schedule grid/list view with live availability from database. Filter by day, category, trainer, intensity. Booking modal with capacity enforcement and scarcity alerts. |
| **Facilities** | `/facilities` | Showcase of gym zones: Main Floor, Strength Hall, Functional Zone, Recovery Suite, Studio A/B, Amenities. Images, features, capacity, hours. |
| **Membership** | `/membership` | Pricing tiers comparison (Essential $79/mo, Performance $149/mo, Elite $299/mo), feature matrix table, FAQ accordion, guarantee section, CTAs to join. |
| **Join** | `/join` | Multi-step membership funnel: Step 1 - Select Plan & Billing; Step 2 - Personal Info (name, email, phone, DOB, emergency contact); Step 3 - Training Goals (experience, goals, injuries, preferred times); Step 4 - Review & Submit. Submits lead to DB, then redirects to Stripe checkout after account creation. |
| **Contact** | `/contact` | Contact form (name, email, phone, inquiry type, message), location info, Google Maps embed, social media links, operating hours. Form submissions persist to `leads` table. |

### Auth Pages

| Page | Route | Description |
|------|-------|-------------|
| **Login** | `/login` | Email/password sign-in form. On success redirects to `/dashboard`. Link to forgot password and signup. Rate limited at API level. |
| **Signup** | `/signup` | Create account: name, email, password (min 12 chars, weak password blocklist), confirm password. Auto-signin on success. Redirects to `/dashboard`. |
| **Forgot Password** | `/forgot-password` | Enter email → sends reset link via Resend. Always shows generic success (prevents email enumeration). |
| **Reset Password** | `/reset-password` | New password + confirm. Token validated server-side. Invalidates all existing sessions. |

### Member Pages (Auth Required)

| Page | Route | Description |
|------|-------|-------------|
| **Dashboard** | `/dashboard` | Welcome header, profile card (name, email, verified status, member since), membership status card (plan, price, dates, payment method, manage plan button), upcoming classes list (from bookings API), quick actions grid, account stats. Sign out and delete account buttons. |

### Admin Pages (Role: admin required)

| Page | Route | Description |
|------|-------|-------------|
| **Admin Overview** | `/admin` | Stats grid (total leads, subscribers, memberships, active MRR), quick action cards, system status indicators. |
| **Admin Leads** | `/admin/leads` | Table of all contact form submissions with name, email, phone, source, date. |
| **Admin Subscribers** | `/admin/subscribers` | Newsletter subscriber list with email, source, subscription date. |
| **Admin Bookings** | `/admin/bookings` | All class reservations with class name, date/time, trainer, location, booked-by email, status badge. |
| **Admin Memberships** | `/admin/memberships` | Subscription management table: user ID, plan, status, price, start date, next billing. Revenue summary stats. |

---

## 2. BACKEND DESIGN

### API Routes (Next.js)

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/auth/[...all]` | GET/POST | None | Better Auth handler: sign-in, sign-up, sign-out, session, password reset. Rate limited per path. |
| `/api/contact` | POST | None | Submit contact form → validates fields → persists to `leads` table. Rate limit: 5/min/IP. |
| `/api/newsletter` | POST | None | Subscribe email → creates pending record + sends confirmation email via Resend. Double opt-in. Rate limit: 5/min/IP. |
| `/api/newsletter?token=X` | GET | None | Confirm or unsubscribe via token in query string. |
| `/api/bookings` | GET | Session | Fetch authenticated user's bookings (IDOR-safe: ignores query params for non-admin). |
| `/api/bookings` | POST | Session | Book a class: validates input, checks capacity with advisory lock, inserts booking, publishes event. Rate limit: 10/min/IP. |
| `/api/bookings/availability` | GET | None | Aggregate confirmed booking counts per class/date (public, no PII). |
| `/api/checkout` | POST | Session | Create Stripe Checkout Session for selected plan. Returns redirect URL. Rate limit: 10/min/IP. |
| `/api/membership` | GET | Session | Get current user's membership status from DB. |
| `/api/membership` | POST | None | Capture membership lead from join funnel → persists to `leads` table. Rate limit: 5/min/IP. |
| `/api/membership` | DELETE | Session | Schedule membership cancellation (sets `cancel_at_period_end` in Stripe). Webhook updates DB. |
| `/api/account/delete` | POST | Session | Cancel Stripe subscription first, then transactionally erase all user data (bookings, memberships, leads, sessions, accounts). Audited. |
| `/api/admin/stats` | GET | Admin | Dashboard statistics: lead count, subscriber count, total/active/inactive memberships. |
| `/api/admin/leads` | GET | Admin | List recent contact leads. |
| `/api/admin/subscribers` | GET | Admin | List newsletter subscribers. |
| `/api/admin/bookings` | GET | Admin | List all class bookings. |
| `/api/admin/memberships` | GET/PATCH | Admin | List memberships / update membership status. |
| `/api/agent/chat` | POST | None | Proxy to FastAPI RAG backend. Forwards query with X-API-Key. Rate limit: 20/min/IP. |
| `/api/vapi/session` | POST | None | Voice agent session gate (rate limited, returns assistant config). |
| `/api/health` | GET | None | Health check endpoint for monitoring. |

### Database Tables

#### `user` (Better Auth managed)
| Column | Type | Constraints |
|--------|------|-------------|
| id | TEXT | PRIMARY KEY |
| name | TEXT | NOT NULL |
| email | TEXT | UNIQUE, NOT NULL |
| emailVerified | BOOLEAN | DEFAULT false |
| image | TEXT | nullable |
| role | TEXT | DEFAULT 'member' (added via ALTER TABLE) |
| createdAt | TIMESTAMPTZ | NOT NULL |
| updatedAt | TIMESTAMPTZ | NOT NULL |

#### `session` (Better Auth managed)
| Column | Type | Constraints |
|--------|------|-------------|
| id | TEXT | PRIMARY KEY |
| token | TEXT | UNIQUE, NOT NULL |
| userId | TEXT | REFERENCES user(id) |
| expiresAt | TIMESTAMPTZ | NOT NULL |
| ipAddress | TEXT | nullable |
| userAgent | TEXT | nullable |

#### `account` (Better Auth managed)
| Column | Type | Constraints |
|--------|------|-------------|
| id | TEXT | PRIMARY KEY |
| accountId | TEXT | NOT NULL |
| providerId | TEXT | NOT NULL |
| userId | TEXT | REFERENCES user(id) |
| accessToken | TEXT | nullable |
| refreshToken | TEXT | nullable |

#### `leads`
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PRIMARY KEY DEFAULT gen_random_uuid() |
| name | TEXT | NOT NULL |
| email | TEXT | NOT NULL |
| phone | TEXT | nullable |
| message | TEXT | nullable |
| metadata | JSONB | nullable (dob, emergency, goals, injuries, etc.) |
| source | TEXT | NOT NULL DEFAULT 'contact_form' |
| created_at | TIMESTAMPTZ | NOT NULL DEFAULT NOW() |

#### `newsletter_subscribers`
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PRIMARY KEY |
| email | TEXT | UNIQUE, NOT NULL |
| source | TEXT | NOT NULL DEFAULT 'newsletter_form' |
| ip_address | TEXT | nullable |
| status | TEXT | CHECK ('pending','confirmed','unsubscribed') |
| confirm_token | TEXT | UNIQUE, nullable |
| confirmed_at | TIMESTAMPTZ | nullable |
| unsubscribed_at | TIMESTAMPTZ | nullable |
| created_at | TIMESTAMPTZ | NOT NULL DEFAULT NOW() |

#### `bookings`
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PRIMARY KEY |
| user_id | TEXT | nullable (FK to user.id) |
| guest_email | TEXT | NOT NULL |
| class_id | TEXT | NOT NULL |
| class_name | TEXT | NOT NULL |
| class_date | DATE | NOT NULL |
| class_time | TIME | NOT NULL |
| trainer | TEXT | NOT NULL |
| location | TEXT | NOT NULL |
| status | TEXT | DEFAULT 'confirmed' |
| created_at | TIMESTAMPTZ | NOT NULL DEFAULT NOW() |

Partial unique index: `(user_id, class_id, class_date) WHERE status = 'confirmed'`

#### `memberships`
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PRIMARY KEY |
| user_id | TEXT | UNIQUE, nullable |
| email | TEXT | nullable |
| stripe_customer_id | TEXT | nullable |
| stripe_subscription_id | TEXT | UNIQUE, nullable |
| plan | TEXT | CHECK ('essential','performance','elite') |
| status | TEXT | CHECK ('active','inactive','expired','cancelled','past_due','unpaid') |
| billing_cycle | TEXT | CHECK ('monthly','annual') |
| current_period_end | TIMESTAMPTZ | nullable |
| price_cents | INTEGER | NOT NULL |
| start_date | DATE | NOT NULL |
| end_date | DATE | nullable |
| next_billing_date | DATE | nullable |
| payment_method | TEXT | nullable |
| payment_last_four | TEXT | nullable |
| created_at | TIMESTAMPTZ | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |

#### `audit_log`
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PRIMARY KEY |
| event | TEXT | NOT NULL |
| actor | TEXT | nullable (opaque user id only) |
| resource | TEXT | nullable |
| result | TEXT | DEFAULT 'success' |
| ip_address | TEXT | nullable |
| request_id | TEXT | nullable |
| metadata | JSONB | nullable |
| created_at | TIMESTAMPTZ | NOT NULL |

#### `deletion_requests`
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PRIMARY KEY |
| user_id | TEXT | NOT NULL |
| email | TEXT | nullable (scrubbed to NULL on completion) |
| requested_at | TIMESTAMPTZ | NOT NULL |
| completed_at | TIMESTAMPTZ | nullable |
| status | TEXT | DEFAULT 'pending' |

#### `rate_limits`
| Column | Type | Constraints |
|--------|------|-------------|
| key | TEXT | PRIMARY KEY |
| window_start | TIMESTAMPTZ | NOT NULL |
| count | INTEGER | NOT NULL DEFAULT 0 |

#### `booking_events`
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PRIMARY KEY |
| booking_id | UUID | NOT NULL |
| user_id | TEXT | NOT NULL |
| class_id | TEXT | NOT NULL |
| class_name | TEXT | NOT NULL |
| class_date | DATE | NOT NULL |
| event_type | TEXT | CHECK ('received','preparing','dispatched') |
| processed_at | TIMESTAMPTZ | nullable |
| created_at | TIMESTAMPTZ | NOT NULL |

#### `documents` (pgvector, FastAPI managed)
| Column | Type | Constraints |
|--------|------|-------------|
| id | SERIAL | PRIMARY KEY |
| content | TEXT | NOT NULL |
| metadata | JSONB | DEFAULT '{}' |
| embedding | vector(1024) | pgvector column |
| tenant_slug | TEXT | NOT NULL DEFAULT 'default' |
| created_at | TIMESTAMPTZ | DEFAULT NOW() |

IVFFlat index on embedding, B-tree index on tenant_slug.

#### `stripe_webhook_events`
| Column | Type | Constraints |
|--------|------|-------------|
| event_id | TEXT | PRIMARY KEY |
| event_type | TEXT | NOT NULL |
| received_at | TIMESTAMPTZ | NOT NULL |
| processed_at | TIMESTAMPTZ | nullable |

---

## 3. DATA FLOW

### Flow A: User Books a Class
```
Browser (classes-client.tsx)
    │ Click "Book" on a class card
    │ Modal opens: confirm step → details step → submit
    │
    ▼
POST /api/bookings {classId, name, email}
    │ Next.js route handler
    │ 1. Rate limit check (10 req/min/IP)
    │ 2. Authenticate session (auth.api.getSession)
    │ 3. Validate fields + email regex
    │ 4. Look up class in config.schedule.classes
    │ 5. BEGIN transaction
    │ 6. SELECT pg_advisory_xact_lock(class+date)
    │ 7. COUNT existing confirmed bookings for this slot
    │ 8. If >= capacity → ROLLBACK, return 409
    │ 9. Check duplicate (same user, same class, same date)
    │ 10. INSERT INTO bookings (guarded subquery ensures capacity)
    │ 11. COMMIT
    │ 12. Publish booking event (fire-and-forget)
    │ 13. Return {success, booking, slots_left, urgent_alert}
    │
    ▼
Neon PostgreSQL (bookings table)
    │ Row inserted with UUID, status='confirmed'
    │
    ▼
Browser receives response
    │ Shows success state with scarcity alert if <= 3 spots left
    │ Modal auto-closes after delay
```

### Flow B: User Joins Membership (Stripe Payment)
```
Browser (/join/join-form.tsx)
    │ Multi-step form: plan → personal info → goals → review
    │ On final submit:
    │
    ▼
POST /api/membership {firstName, lastName, email, phone, plan, ...}
    │ Validates fields, rate limits (5/min)
    │ Persists as lead in `leads` table (metadata JSONB captures extras)
    │ Returns success message
    │
    ▼
User creates account (if not already signed in)
    │ signUp.email({name, email, password})
    │ → Better Auth creates user + session
    │
    ▼
POST /api/checkout {plan, billing: 'monthly'}
    │ Requires authenticated session
    │ Looks up STRIPE_PRICE_ID_<PLAN> env var
    │ Creates Stripe Checkout Session (mode: subscription)
    │ Sets client_reference_id = user.id, metadata = {plan, user_id}
    │ Returns {url: stripe_checkout_url}
    │
    ▼
Browser redirects to Stripe hosted checkout
    │ User enters card details on Stripe's page
    │
    ▼
Stripe fires webhook → POST /webhooks/stripe (FastAPI backend)
    │ Verifies signature (stripe.Webhook.construct_event)
    │ Claims event_id in stripe_webhook_events (idempotency)
    │ Handles checkout.session.completed:
    │   Retrieves subscription from Stripe API
    │   Upserts into memberships table (plan, status, dates, price)
    │ Returns 200 on success, 500 on failure (triggers Stripe retry)
    │
    ▼
Browser redirected back to /join/success?session_id=...
    │ Validates ownership: client_reference_id matches authenticated viewer
    │ Shows membership confirmation
```

### Flow C: RAG Chatbot Query
```
Browser (chatbot.tsx widget)
    │ User types question → POST /api/agent/chat {query}
    │
    ▼
Next.js proxy (/api/agent/chat/route.ts)
    │ Rate limit (20/min/IP)
    │ Validates query length (≤500 chars)
    │ Adds X-API-Key header from BACKEND_API_KEY env
    │ Forwards to BACKEND_API_URL/api/v1/agent/chat (45s timeout)
    │
    ▼
FastAPI (routers/chat.py)
    │ SlowAPI rate limit (20/min)
    │ Input sanitization (strip HTML, null bytes, control chars)
    │ Calls rag_agent.ask(query)
    │
    ▼
RAG Agent (services/rag_agent.py)
    │ 1. Cohere embed_query → embedding vector (1024 dims)
    │ 2. pgvector search_documents(embedding, top_k=5, tenant_slug)
    │ 3. Similarity gate: reject results below MIN_SIMILARITY (0.55)
    │ 4. Format context from retrieved documents
    │ 5. Groq chat.completions.create(model, messages=[system, user])
    │ 6. Parse answer + sources + confidence
    │
    ▼
Response flows back through proxy → Browser
    │ Shows answer text, source citations, confidence indicator
```

### Flow D: Account Deletion
```
Browser (dashboard → Delete Account button)
    │ confirm() dialog → POST /api/account/delete
    │
    ▼
Next.js route handler
    │ 1. Authenticate session
    │ 2. Rate limit (3/hour/user)
    │ 3. Look up membership → if active Stripe sub exists:
    │    stripe.subscriptions.cancel(subscriptionId)
    │    (If cancel fails → 409, abort deletion)
    │ 4. Log audit: ACCOUNT_DELETION_REQUESTED
    │ 5. Insert into deletion_requests
    │ 6. Transactional erasure:
    │    DELETE FROM bookings WHERE user_id = ...
    │    DELETE FROM booking_events WHERE user_id = ...
    │    DELETE FROM memberships WHERE user_id = ...
    │    DELETE FROM newsletter_subscribers WHERE lower(email) = ...
    │    DELETE FROM leads WHERE lower(email) = ...
    │    DELETE FROM session WHERE userId = ...
    │    DELETE FROM account WHERE userId = ...
    │    DELETE FROM "user" WHERE id = ...
    │    UPDATE deletion_requests SET status='completed', email=NULL
    │ 7. Log audit: ACCOUNT_DELETED
    │
    ▼
Browser signs out → redirects to home
```

---

## 4. FINAL STACK (ONE DECISION EACH)

| Layer | Decision | Justification |
|-------|----------|---------------|
| Frontend | **Next.js 16** (App Router) | Already implemented; full-stack React with server components, file-based routing, streaming SSR, and built-in API routes |
| Backend | **Node.js** (via Next.js API routes) + **Python FastAPI** (for RAG/AI only) | Node handles auth, payments, CRUD; Python isolates ML workload (embeddings, LLM, vector search) where it excels |
| Database | **Neon Postgres** (serverless) | Single database shared between Next.js and FastAPI; native pgvector support; point-in-time recovery; zero-ops scaling |
| Auth | **Better Auth** | Full TypeScript-native auth with email/password, JWT sessions, role-based access, and direct Postgres integration. No vendor lock-in. |
| Payment | **Stripe** | Subscription billing with hosted checkout, webhook lifecycle management, customer portal, and PCI compliance handled entirely off-server. |

---

*Blueprint Version 1.0 — Generated by Senior Project Architect*