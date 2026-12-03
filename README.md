# AURA FITNESS - Premium Gym & Fitness Club Platform

Full-stack web application, member portal, class booking engine, Stripe subscription billing system, and grounded AI concierge built for **AURA FITNESS** — a single-club performance training and recovery facility.

---

## Preview

> UI screenshots are not committed to the repository yet. To preview locally, start the Next.js server (`npm run dev`) and open `http://localhost:3000`.
>
> Suggested capture targets for `docs/screenshots/`:
> - `docs/screenshots/home-hero.png` — Dark theme (`#030303` / `#FF6B00`) landing page & program showcase (`1440px` and `375px`)
> - `docs/screenshots/classes-schedule.png` — Live weekly class schedule & seat availability (`/classes`)
> - `docs/screenshots/member-dashboard.png` — Authenticated member portal, bookings, and billing status (`/dashboard`)
> - `docs/screenshots/admin-overview.png` — Role-gated operations dashboard & live health status (`/admin`)

---

## Tech Stack

| Layer | Technology | Version / Model | Role |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | Next.js (App Router, Turbopack) | `16.3.1` | SSR/SSG pages, BFF API routes, route-protection proxy |
| **UI Runtime & Styling** | React, TypeScript, Tailwind CSS | `19.1.9` / `5.6.3` / `4.3.3` | Component rendering, strict typing, dark design tokens |
| **Motion & UI Primitives** | Framer Motion, GSAP, Base UI, Lucide | `13.5` / `3.15` / `1.8` | Scroll reveals, accessible primitives, iconography |
| **Authentication** | Better Auth + `pg` | `1.7.2` | Email/password auth, scrypt hashing, verified sessions, RBAC |
| **Validation** | Zod + Pydantic v2 | `4.6.7` / `>=2.10.4` | Request schema validation across TS & Python boundaries |
| **Backend AI Service** | FastAPI + Uvicorn + SlowAPI | `>=0.141.1` / `>=0.34.0` | Dedicated RAG chat, document ingestion, and webhook service |
| **Database & Vector Store** | Neon Serverless PostgreSQL + `pgvector` | Postgres 16 / `vector 0.8` | Relational app state, rate-limit counters, 1024-d `HNSW` index |
| **Python DB Driver** | `asyncpg` + `pgvector` | `>=0.30.0` / `>=0.3.6` | Pooled async Postgres connections with native `vector` codec |
| **Agent Orchestration** | OpenAI Agents SDK (`openai-agents`) | `>=0.1.0` | Tool-calling RAG loop (`Agent`, `Runner.run`, `@function_tool`) |
| **Embeddings** | Cohere API (`cohere`) | `embed-english-v3.0` | 1024-dimensional document and query embeddings |
| **Primary & Fallback LLMs** | Groq + Google Gemini (`google-genai`) | `openai/gpt-oss-120b` / `gemini-2.5-flash` | Low-latency primary inference on Groq with automatic Gemini fallback |
| **Payments** | Stripe (`stripe` Node & Python SDKs) | `22.6.2` (`2026-08-26.dahlia`) | Recurring monthly subscriptions & HMAC-verified webhooks |
| **Transactional Email** | Resend | `6.25.0` | Email verification, password resets, double opt-in newsletter |
| **Voice Concierge** | Vapi Web SDK (`@vapi-ai/web`) | `2.7.0` | Browser voice assistant with server-gated session config |

---

## Features

- **Public Marketing & Discovery:** Static and server-rendered pages for training programs (`/programs/[slug]`), coach profiles (`/trainers/[slug]`), club zones (`/facilities`), transparent monthly tiers (`/membership`), and contact inquiries (`/contact`).
- **Live Class Schedule & Transactional Booking:** `/classes` displays live seat counts from `/api/bookings/availability`. Active paid members book classes via `POST /api/bookings` under a PostgreSQL transaction + `pg_advisory_xact_lock` so concurrent requests cannot overbook a session or create duplicate reservations. Members cancel upcoming reservations via `DELETE` or `PATCH /api/bookings`.
- **Stripe Monthly Subscription Lifecycle:** `/join` captures member onboarding details and redirects authenticated users to Stripe Checkout (`POST /api/checkout`) using server-side Stripe Price IDs (`essential` $79/mo, `performance` $149/mo, `elite` $299/mo). Memberships activate and update exclusively through signature-verified, idempotent Stripe webhooks implemented on both Next.js (`/api/webhooks/stripe`) and FastAPI (`/webhooks/stripe`).
- **Member Dashboard & Self-Service Account Erasure:** `/dashboard` shows active membership status, upcoming class bookings, and scheduled cancellation (`cancel_at_period_end`), plus transactional account deletion (`POST /api/account/delete`) that cancels any active Stripe subscription before erasing user records.
- **Role-Based Admin Console:** `/admin` (gated server-side via the `user.role = 'admin'` column, never client flags) provides live `/api/health` monitoring and operational views for memberships, class bookings, contact leads, and newsletter subscribers.
- **Double Opt-In Newsletter:** `POST /api/newsletter` stores subscribers as `pending`, sends a Resend confirmation link (`/api/newsletter?token=...`), and supports one-click unsubscription (`/api/newsletter?token=...&action=unsubscribe`).
- **Grounded AI Concierge & Voice Widget:** Floating chat widget proxies through `/api/agent/chat` to FastAPI (`/api/v1/agent/chat`), retrieving tenant-scoped chunks from Neon `pgvector` before answering. Includes a browser voice concierge widget powered by Vapi.

---

## Architecture

```text
+-------------------------------------------------------------------------+
|                        Browser (Desktop & Mobile)                       |
|   Pages (/programs, /classes, /join, /dashboard, /admin) + Chat/Voice   |
+------------------------------------+------------------------------------+
                                     | HTTPS
                                     v
+-------------------------------------------------------------------------+
|               Next.js 16.3.1 App Router (Vercel / Node.js)              |
|  - src/proxy.ts: path sanitization, session guard (/dashboard, /admin)  |
|  - /api/auth/[...all]: Better Auth (scrypt, email verification, RBAC)   |
|  - /api/checkout, /api/membership, /api/webhooks/stripe: Stripe billing |
|  - /api/bookings: paid-member check + advisory-locked Postgres tx       |
|  - /api/newsletter, /api/contact, /api/admin/*: Zod + 5/min rate limit  |
|  - /api/agent/chat: BFF proxy (injects server X-API-Key + client IP)    |
+------------------+-----------------------------------+------------------+
                   | SQL / Serverless HTTP & pg Pool   | HTTPS (X-API-Key)
                   v                                   v
+--------------------------------------+   +------------------------------+
|   Neon PostgreSQL + pgvector (HNSW)  |   |   FastAPI Service (Python)   |
|  - Auth, memberships, bookings,      |<--|  - /api/v1/agent/chat        |
|    leads, subscribers, rate_limits,  |   |  - /api/v1/ingest/documents  |
|    audit_log, stripe_webhook_events  |   |  - /webhooks/stripe          |
|  - documents: vector(1024) embeddings|   |  - asyncpg pool (vector init)|
+--------------------------------------+   +-------+--------------+-------+
                   ^                               |              |
                   | Stripe Webhooks               | Embeddings   | LLM
        +----------+----------+                    v              v
        | Stripe + Resend API |             +------------+  +-------------+
        +---------------------+             | Cohere API |  | Groq API    |
                                            | embed-v3.0 |  | + Gemini SDK|
                                            +------------+  +-------------+
```

---

## Getting Started

### Prerequisites

- **Node.js** `22.12+` (required for native `--experimental-strip-types` test execution) and `npm`
- **Python** `3.11+` with `venv`
- **Neon PostgreSQL** database with the `vector` (`pgvector`) extension available
- API credentials for **Stripe** (test mode), **Cohere**, and **Groq** (plus optional **Resend**, **Gemini**, and **Vapi** keys)

### 1. Install Dependencies

```bash
# Frontend dependencies (run from repository root)
npm install

# Backend virtual environment & dependencies
python -m venv backend/venv
# Windows PowerShell:
backend\venv\Scripts\python.exe -m pip install -r backend/requirements.txt
# macOS / Linux:
# backend/venv/bin/pip install -r backend/requirements.txt
```

### 2. Configure Environment Files

Copy both templates and populate the required values (never commit `.env` or `backend/.env`):

```bash
cp .env.example .env
cp backend/.env.example backend/.env
```

Generate matching random secrets for `BETTER_AUTH_SECRET` and the shared `BACKEND_API_KEY` / `API_KEY`:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

### 3. Initialize Database & Ingest Knowledge Base

```bash
# Create Better Auth tables (user, session, account, verification)
npx tsx scripts/create-auth-tables.ts

# Create application tables & indexes (leads, bookings, memberships, rate_limits, etc.)
npx tsx scripts/setup-db.ts

# Embed and ingest backend/data/gym_content.md (15 chunks) into Neon pgvector
backend\venv\Scripts\python.exe backend/routers/ingest.py
```

### 4. Run Development Servers

Start FastAPI and Next.js in separate terminals:

```bash
# Terminal 1 — FastAPI backend on http://localhost:8000
cd backend
..\backend\venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000

# Terminal 2 — Next.js frontend on http://localhost:3000
npm run dev
```

To promote an existing registered account to `admin` (after signing up via `/signup` and setting `ADMIN_EMAILS` in `.env`):

```bash
npx tsx scripts/bootstrap-admin.ts
```

---

## Environment Variables

### Root `.env` (Next.js)

| Variable | Required | Description |
| :--- | :---: | :--- |
| `DATABASE_URL` | Yes | Neon PostgreSQL connection string (`?sslmode=require`) |
| `BETTER_AUTH_SECRET` | Yes | 32+ byte random secret used to sign sessions and tokens |
| `BETTER_AUTH_URL` | Yes | Base URL for auth callbacks (`http://localhost:3000` locally) |
| `NEXT_PUBLIC_SITE_URL` | Yes | Canonical site origin used for metadata and Stripe redirect URLs |
| `BACKEND_API_URL` | Yes | FastAPI base URL (`http://localhost:8000` locally) |
| `BACKEND_API_KEY` | Yes | Shared secret sent as `X-API-Key` to FastAPI (must match `API_KEY`) |
| `STRIPE_SECRET_KEY` | Yes | Server-only Stripe secret key (`sk_test_...` / `sk_live_...`) |
| `STRIPE_PUBLISHABLE_KEY` | No | Browser-safe Stripe publishable key |
| `STRIPE_PRICE_ID_ESSENTIAL` | Yes | Recurring monthly Stripe Price ID for Essential ($79/mo) |
| `STRIPE_PRICE_ID_PERFORMANCE` | Yes | Recurring monthly Stripe Price ID for Performance ($149/mo) |
| `STRIPE_PRICE_ID_ELITE` | Yes | Recurring monthly Stripe Price ID for Elite ($299/mo) |
| `STRIPE_WEBHOOK_SECRET` | Yes | Stripe webhook signing secret (`whsec_...`) for `/api/webhooks/stripe` |
| `RESEND_API_KEY` | Optional* | Resend API key (*required to deliver verification/reset/newsletter emails) |
| `EMAIL_FROM` | Optional | Verified sender address for transactional emails |
| `TRUST_PROXY` | Prod: `true` | Set `true` behind Vercel/reverse proxy to trust `x-real-ip` / rightmost `x-forwarded-for` |
| `FORCE_HTTPS` | Optional | Set `true` in production when enforcing HTTPS redirect headers |
| `VAPI_API_KEY` / `VAPI_ASSISTANT_ID` | Optional | Server-side credentials for `/api/vapi/session` |
| `NEXT_PUBLIC_VAPI_PUBLIC_KEY` / `NEXT_PUBLIC_VAPI_AGENT_ID` | Optional | Public Vapi Web SDK keys for browser voice concierge |
| `NEXT_PUBLIC_GOOGLE_MAPS_KEY` | Optional | Referrer-restricted browser Maps key |
| `ADMIN_EMAILS` | Optional | Comma-separated emails read **only** by `scripts/bootstrap-admin.ts` |

### `backend/.env` (FastAPI)

| Variable | Required | Description |
| :--- | :---: | :--- |
| `DATABASE_URL` | Yes | Same Neon PostgreSQL connection string (`?sslmode=require`) |
| `COHERE_API_KEY` | Yes | Cohere API key (validated at startup; fails fast on missing or HTTP `401`) |
| `GROQ_API_KEY` | Yes | Groq API key (validated at startup; fails fast on missing or HTTP `401`) |
| `GEMINI_API_KEY` | Optional | Google Gemini API key enabling automatic `google-genai` LLM fallback |
| `EMBEDDING_MODEL` | No | Defaults to `embed-english-v3.0` (1024 dimensions) |
| `LLM_MODEL` | No | Defaults to `openai/gpt-oss-120b` (validated against Groq `/openai/v1/models` on boot) |
| `GEMINI_MODEL` | No | Defaults to `gemini-2.5-flash` |
| `API_KEY` | Yes | Shared server-to-server key matching Next.js `BACKEND_API_KEY` |
| `STRIPE_WEBHOOK_SECRET` | Optional* | Signing secret if pointing Stripe webhooks to FastAPI `/webhooks/stripe` |
| `STRIPE_SECRET_KEY` | Optional* | Used by FastAPI Stripe webhook to retrieve subscription details |
| `OMNIDIM_WEBHOOK_SECRET` | Optional | HMAC-SHA256 secret for `/webhooks/omnidim` |
| `FRONTEND_URL` | Yes | Primary allowed CORS origin (`http://localhost:3000` locally) |
| `CORS_EXTRA_ORIGINS` | Optional | Comma-separated additional allowed HTTPS origins |

---

## Database Schema

All application tables live in Neon PostgreSQL (`public` schema) and are idempotently verified by `src/lib/db.ts` (`ensureSchema()`) and `backend/database.py` (`init_db()`):

| Table | Primary Key / Key Indexes | Purpose |
| :--- | :--- | :--- |
| `user` | `id TEXT PK` | Better Auth user accounts plus `role TEXT DEFAULT 'member'` (`member` \| `admin`) |
| `session` | `id TEXT PK`, `"userId"` | Active authenticated browser sessions |
| `account` | `id TEXT PK`, `"userId"` | Better Auth credential/password hash storage (scrypt) |
| `verification` | `id TEXT PK` | Email verification and password-reset single-use tokens |
| `memberships` | `id UUID PK`, `UNIQUE(user_id)`, `UNIQUE(stripe_subscription_id)` | Member subscription state (`essential`/`performance`/`elite`, `status`, period dates, `price_cents`) |
| `stripe_webhook_events` | `event_id TEXT PK` | Atomic idempotency log ensuring each Stripe event ID is processed at most once |
| `bookings` | `id UUID PK`, partial `UNIQUE(user_id, class_id, class_date) WHERE status = 'confirmed'` | Confirmed and cancelled class reservations |
| `booking_events` | `id UUID PK`, partial index `WHERE processed_at IS NULL` | Durable transactional outbox for class booking events |
| `leads` | `id UUID PK`, `lower(email)` index | Contact form and `/join` onboarding inquiries (`JSONB` metadata) |
| `newsletter_subscribers` | `id UUID PK`, `UNIQUE(email)`, `UNIQUE(confirm_token)` | Double opt-in newsletter list (`pending`, `confirmed`, `unsubscribed`) |
| `documents` | `id SERIAL PK`, `HNSW (embedding vector_cosine_ops)`, `(tenant_slug)` | Tenant-scoped RAG chunks and 1024-d Cohere embeddings |
| `rate_limits` | `key TEXT PK`, `(window_start)` | Shared sliding-window rate-limit counters across serverless instances |
| `audit_log` | `id UUID PK`, `(created_at DESC)` | Security & lifecycle audit trail (bookings, subscriptions, deletions) |
| `deletion_requests` | `id UUID PK` | GDPR/CCPA erasure tracking (`email` scrubbed to `NULL` upon completion) |

---

## API Endpoints

### Next.js Route Handlers (`src/app/api`)

| Method | Path | Auth / Rate Limit | Description |
| :--- | :--- | :--- | :--- |
| `GET, POST` | `/api/auth/[...all]` | Public / `5/min` on sign-in, sign-up, reset | Better Auth session, registration, verification, and password reset endpoints |
| `POST` | `/api/checkout` | Session required / `5/min` | Creates a monthly Stripe Checkout subscription session |
| `POST` | `/api/webhooks/stripe` | `Stripe-Signature` HMAC / `60/min` | Verified, idempotent Stripe webhook handler updating `memberships` |
| `GET` | `/api/membership` | Session required / `5/min` | Returns the signed-in user's current membership record |
| `POST` | `/api/membership` | Public / `5/min` | Captures `/join` onboarding lead metadata prior to checkout |
| `DELETE` | `/api/membership` | Session required / `3/min` | Schedules `cancel_at_period_end: true` on the user's Stripe subscription |
| `GET` | `/api/bookings/availability` | Public / `60/min` | Aggregate confirmed seat counts per `(class_id, date)` for the next 7 days |
| `GET` | `/api/bookings` | Session required / `5/min` | Lists the caller's own bookings (or user-filtered bookings for admins) |
| `POST` | `/api/bookings` | Active paid member (`403` otherwise) / `5/min` | Books a class under a PostgreSQL advisory lock |
| `DELETE, PATCH` | `/api/bookings` | Session required / `5/min` | Cancels a confirmed booking owned by the signed-in user |
| `POST` | `/api/contact` | Public / `5/min` | Validates and stores a contact inquiry |
| `POST, GET` | `/api/newsletter` | Public / `5/min` | Subscribes (`POST`) and handles token confirmation / unsubscription (`GET`) |
| `POST` | `/api/agent/chat` | Public / `5/min` | Validates query and proxies to FastAPI `/api/v1/agent/chat` |
| `GET` | `/api/vapi/session` | Public / `10/min` | Returns public Vapi assistant configuration when voice keys are configured |
| `POST` | `/api/account/delete` | Session required / `3/hr` | Cancels active Stripe billing and transactionally erases user data |
| `GET` | `/api/health` | Public / `5/min` | Checks Neon database connectivity and returns health status |
| `GET, PATCH` | `/api/admin/*` | Admin role required / `5/min` | Admin endpoints (`check`, `stats`, `leads`, `bookings`, `memberships`, `subscribers`) |

### FastAPI Endpoints (`backend/`)

| Method | Path | Auth / Rate Limit | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/agent/chat` | `X-API-Key` / `5/min` | Executes the grounded OpenAI Agents SDK RAG pipeline |
| `POST` | `/api/v1/ingest/documents` | `X-API-Key` / `10/min` | Embeds and inserts sanitized knowledge chunks into `documents` |
| `POST` | `/webhooks/stripe` | `Stripe-Signature` HMAC / `60/min` | FastAPI mirror of the verified, idempotent Stripe webhook processor |
| `POST` | `/webhooks/omnidim` | `X-Webhook-Signature` HMAC / `60/min` | Signature-verified OmniDimension voice webhook receiver |
| `GET` | `/health` | Public / `30/min` | Lightweight container liveness check |

---

## AI/RAG Pipeline

The concierge pipeline (`backend/services/rag_agent.py`, `backend/services/embeddings.py`, `backend/routers/ingest.py`) is designed so the model cannot fabricate prices, invent trainers, or leak member data:

1. **Structured Knowledge Source (`backend/data/gym_content.md`):** Contains 15 markdown sections tagged by category (`general`, `membership`, `trainers`, `schedule`, `booking`, `programs`, `facilities`, `contact`, `privacy`) matching the club's real pricing ($79/$149/$299/mo), coaches (`Marcus Rodriguez`, `Sarah Chen`, `James Mitchell`, `Elena Vargas`), and 24 weekly classes.
2. **Cohere Embeddings & `pgvector` HNSW:** `backend/routers/ingest.py` embeds sections via Cohere `embed-english-v3.0` (`input_type="search_document"`, 1024 floats) and stores them in Neon `documents` indexed with `USING hnsw (embedding vector_cosine_ops)`. Every connection in `asyncpg.create_pool` registers the `vector` codec via `init=register_vector`.
3. **Deterministic Pre-LLM Guardrails:** Before any network call, `run_rag()` runs regex-based prompt-injection/credential-probe detection (`detect_prompt_injection`) and cross-member PII request detection (`detect_privacy_violation`, covering English and Roman Urdu/Hindi phrasing), returning immediate refusals (`confidence = 0.0`) when triggered.
4. **OpenAI Agents SDK Tool Loop + Similarity Gate (`MIN_SIMILARITY = 0.55`):** `Runner.run(..., max_turns=4)` executes `AuraFitnessConcierge` (`OpenAIChatCompletionsModel` backed by Groq `openai/gpt-oss-120b`), which invokes `@function_tool` `search_gym_knowledge`. Query embeddings use `input_type="search_query"`, filter strictly by `tenant_slug`, and drop any chunk scoring below `0.55` cosine similarity. Response `confidence` is computed from the minimum similarity score of the retrieved evidence chunks.
5. **Gemini SDK Fallback & Startup Fail-Fast:** If Groq returns a transient `5xx`/rate-limit failure and `GEMINI_API_KEY` is configured, `rag_agent.py` automatically falls back to `google-genai` (`gemini-2.5-flash`) over the same retrieved context. During FastAPI startup (`backend/llm_check.py`), both `GROQ_API_KEY` (model catalog check) and `COHERE_API_KEY` (embedding probe) are validated; HTTP `401`/`403` errors raise `ProviderAuthError` immediately rather than failing silently.

---

## Security

- **Layered Rate Limiting:** Next.js enforces `5/min` limits across auth, admin, checkout, booking, membership, contact, newsletter, health, and chat routes using a shared Postgres `rate_limits` table (`src/lib/rate-limit.ts`) that fails closed (`503`) if the DB is unreachable. FastAPI enforces per-route limits via a shared proxy-aware SlowAPI `Limiter` (`backend/security.py`).
- **Spoof-Resistant Client IP Extraction:** `src/lib/request-ip.ts` ignores client-supplied forwarding headers unless `TRUST_PROXY=true`, and when behind a proxy reads `x-real-ip` or the **rightmost** `x-forwarded-for` hop.
- **PII Masking in Logs:** `src/lib/pii.ts` (`maskPii`, `formatSafeError`) and `backend/security.py` (`PIISafeFilter`, `mask_pii`) redact emails (`j***@domain.com`), phone numbers (`***-***-1234`), and 16-digit card numbers (`****1234`) before logging, and strip raw Stripe customer/subscription objects from error logs.
- **IDOR & Data-Leak Prevention:**
  - `GET /api/bookings` and `DELETE/PATCH /api/bookings` scope queries strictly to `session.user.id`. Unverified `guest_email` matching is disabled.
  - `/join/success` verifies `checkout.client_reference_id === viewerId` before rendering subscription details.
  - `POST /api/account/delete` only deletes email-keyed rows (`leads`, `newsletter_subscribers`) when `session.user.emailVerified === true`.
- **Authentication & Email Verification:** Better Auth (`src/lib/auth.ts`) enforces `requireEmailVerification: true` unconditionally (even if `RESEND_API_KEY` is unset in dev), `minPasswordLength: 12`, session revocation on password reset, `httpOnly`/`sameSite: lax` cookies, and a server-side weak-password blocklist.
- **Payment Integrity:** Checkout prices are resolved exclusively from server env vars (`STRIPE_PRICE_ID_*`). Both Stripe webhook receivers verify raw payloads with `constructEvent` and claim event IDs atomically in `stripe_webhook_events` (`ON CONFLICT DO NOTHING`), releasing the claim on `500` so Stripe retries succeed; re-subscriptions update existing `user_id` rows cleanly without `UniqueViolationError`.
- **HTTP Security Headers:** `next.config.ts` sets `Content-Security-Policy` (no `unsafe-eval` in production), `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and `Permissions-Policy: camera=(), microphone=(self), geolocation=(), interest-cohort=()`.

---

## Testing

Run the full verification suite from the repository root:

```bash
# 1. Node.js unit & live Neon integration tests (16 tests)
npm test

# 2. Python backend unit & live Neon integration tests (26 tests)
backend\venv\Scripts\python.exe -m unittest discover -s backend/tests -v

# 3. TypeScript compiler check & production Next.js build
npm run typecheck
npm run build

# 4. Python bytecode compilation check
python -m py_compile backend/main.py backend/database.py backend/config.py backend/llm_check.py backend/services/rag_agent.py

# 5. Repository secret scan (requires gitleaks CLI)
gitleaks detect --source . --no-git
```

**What is covered:**
- `tests/pii.test.ts` — Email, phone, and card redaction plus safe error formatting.
- `tests/request-ip.test.ts` — Trusted vs. untrusted proxy IP extraction, cookie identity, and header-spoofing resistance.
- `tests/db-and-stripe-webhook.test.ts` — Schema unique index parity, Stripe `constructEvent` HMAC verification, `stripe_webhook_events` idempotency, and live Neon cancel -> re-subscribe flow.
- `tests/voice-mic-policy.test.ts` — `Permissions-Policy` `microphone=(self)` verification.
- `backend/tests/test_api_key_auth.py` & `test_signatures.py` — Constant-time `X-API-Key` auth and Stripe/OmniDimension HMAC + replay checks.
- `backend/tests/test_rate_limiter.py` — Shared `app.state.limiter` instance and rightmost `X-Forwarded-For` parsing.
- `backend/tests/test_db_and_resubscribe.py` — `asyncpg` `init=register_vector` pool hook, `HNSW` index DDL, and live Neon cancel -> re-subscribe flow.
- `backend/tests/test_model_validation.py` & `test_ai_rag_pipeline.py` — Missing-key/HTTP-`401` fail-fast checks, `gym_content.md` chunking, OpenAI Agents SDK `MaxTurnsExceeded` propagation, Gemini fallback, and deterministic injection/privacy refusals.

---

## Deployment

### 1. FastAPI Backend (Render or Google Cloud Run)

1. Set the service root directory to `backend/`.
2. Build command: `pip install -r requirements.txt`
3. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
4. Configure all required `backend/.env` variables in the platform secret manager, setting `FRONTEND_URL` to your exact production Vercel URL (e.g., `https://aura-fitness.vercel.app`) and `FORCE_HTTPS=true`.
5. Run `python routers/ingest.py` once against the production Neon database so `documents` is populated.

### 2. Next.js Frontend (Vercel)

1. Import the repository into Vercel (framework preset: **Next.js**, root directory: `./`).
2. Add all root `.env` variables in Vercel Project Settings:
   - Set `BACKEND_API_URL` to the HTTPS URL of your Render/Cloud Run FastAPI service.
   - Set `BACKEND_API_KEY` equal to FastAPI's `API_KEY`.
   - Set `NEXT_PUBLIC_SITE_URL` and `BETTER_AUTH_URL` to your production domain.
   - Set `TRUST_PROXY=true` and `FORCE_HTTPS=true`.
3. Configure a Stripe webhook endpoint pointing to `https://<your-domain>/api/webhooks/stripe` subscribing to:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_failed`
   Copy the endpoint's `whsec_...` secret into `STRIPE_WEBHOOK_SECRET`.

---

## Known Limitations

- **Monthly Billing Only:** Online checkout intentionally supports recurring monthly subscriptions (`essential`, `performance`, `elite`). Annual billing and promotional free trials are rejected by `/api/checkout` until corresponding Stripe Price IDs and proration policies are configured.
- **Placeholder Physical Contact Details:** `src/config/demo-data.ts` (`contactConfig`) ships with RFC-reserved placeholder phone/email values (`+1 (555) 000-0000`, `contact@example.com`, `1250 Fitness Boulevard`). Replace these with the club's real contact details and re-run `backend/routers/ingest.py` before going live.
- **Member Testimonials Pending:** `src/components/sections/testimonials-carousel.tsx` intentionally renders a "Member Testimonials Coming Soon" state rather than unverified stock quotes until authenticated member reviews are collected.
- **Tier Enforcement Granularity on Class Bookings:** `POST /api/bookings` verifies `membership.status === 'active'`, allowing any active paid member to reserve a class; enforcing a `performance`/`elite`-only tier gate at the API layer (matching the marketing comparison table) is not yet enabled.
- **FastAPI In-Memory Rate Limiter:** Next.js rate limits are shared across serverless instances in Neon Postgres (`rate_limits`), whereas FastAPI's SlowAPI limiter stores counters per worker process in memory. Multi-replica FastAPI deployments should back SlowAPI with Redis or Postgres.
- **OmniDimension Event Handlers:** `/webhooks/omnidim` verifies HMAC-SHA256 signatures and logs incoming call events, but downstream CRM/lead persistence for completed voice calls is not yet wired up.

---

## Roadmap

- Enforce plan-tier eligibility (`performance` and `elite`) and advance-booking windows (7-day vs. 14-day) directly inside `POST /api/bookings`.
- Add a background worker to process pending rows in `booking_events` and send Resend booking confirmation/reminder emails.
- Wire `/webhooks/omnidim` `call.completed` payloads into the `leads` and `audit_log` tables.
- Add a Stripe Customer Portal session endpoint so members can update payment methods and download invoices from `/dashboard`.
- Build a moderated member review submission flow to populate the testimonials section with verified member stories.

---

## License

Proprietary — Copyright (c) 2026 AURA FITNESS. All rights reserved. Unauthorized copying, distribution, or commercial redistribution of this software is prohibited without written permission.
