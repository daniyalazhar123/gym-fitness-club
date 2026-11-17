# Environment Setup — AURA FITNESS

Two env files: `.env` (Next.js) and `backend/.env` (FastAPI). Templates:
`.env.example` and `backend/.env.example`. NEVER commit real env files.

## Root .env (Next.js)
| Key | Required | Notes |
|---|---|---|
| DATABASE_URL | yes | Neon Postgres, `sslmode=require` |
| BETTER_AUTH_SECRET | yes | 32+ random chars; regenerate = sessions reset |
| BETTER_AUTH_URL | yes | `http://localhost:3000` dev |
| BACKEND_API_URL | yes | FastAPI base URL |
| BACKEND_API_KEY | yes* | MUST equal backend `API_KEY`; generate: `python -c "import secrets; print(secrets.token_hex(32))"`. Without it the chatbot 503s. (*required for chat) |
| NEXT_PUBLIC_SITE_URL | yes | site + Stripe success/cancel URLs |
| TRUST_PROXY | dev: false | MUST be `true` in production behind Vercel/Cloud Run |
| STRIPE_SECRET_KEY | yes* | server-only; checkout + account deletion |
| STRIPE_PUBLISHABLE_KEY | no | browser |
| STRIPE_PRICE_ID_* (3) | yes* | monthly recurring prices; annual billing intentionally unavailable |
| STRIPE_WEBHOOK_SECRET | yes* | `whsec_...` from Stripe webhook settings |
| RESEND_API_KEY / EMAIL_FROM | optional | newsletter opt-in + transactional email; absent = newsletter stays pending (consent never assumed) |
| VAPI_API_KEY / VAPI_ASSISTANT_ID | optional | server-side voice session gate; absent → route 503 |
| NEXT_PUBLIC_VAPI_PUBLIC_KEY / NEXT_PUBLIC_VAPI_AGENT_ID | optional | browser SDK (safe to expose) |
| OMNIDIM_WEBHOOK_SECRET | optional | OmniDimension webhook verification |
| ADMIN_EMAILS | optional | ONLY used by `scripts/bootstrap-admin.ts` — never runtime authz |
| NEXT_PUBLIC_GOOGLE_MAPS_KEY | optional | restrict by HTTP referrer |

## backend/.env (FastAPI)
| Key | Required | Notes |
|---|---|---|
| DATABASE_URL | yes | same Neon instance |
| COHERE_API_KEY | yes* | embeddings (`embed-english-v3.0`, 1024 dims) |
| GROQ_API_KEY | yes* | LLM |
| EMBEDDING_MODEL | no | default embed-english-v3.0 |
| LLM_MODEL | no | NOTE: code reads `LLM_MODEL` — `GROQ_MODEL` is NOT read |
| API_KEY | yes* | shared server-to-server key; /chat and /ingest fail closed without it |
| STRIPE_WEBHOOK_SECRET / STRIPE_SECRET_KEY | yes* | webhook verification + subscription retrieval |
| FRONTEND_URL / CORS_EXTRA_ORIGINS | yes* | strict CORS allowlist |
| FORCE_HTTPS | no | prod behind TLS-terminating proxy |

## First-run sequence
1. `cp .env.example .env` and fill values (same for backend).
2. `npx tsx scripts/setup-db.ts` — creates all tables/indexes
   (mirrors of runtime ensureSchema + backend init_db).
3. Start backend: `backend\venv\Scripts\python.exe -m uvicorn main:app --port 8000`
   (workdir `backend/`).
4. Start frontend: `npm run dev`.
5. Create an account via /signup, then promote:
   `npx tsx scripts/bootstrap-admin.ts`.
6. Point a Stripe CLI listener at `http://localhost:8000/webhooks/stripe`
   with the secret in backend/.env for local payment testing.

## Rotation (do this — the on-disk secrets are treated as burned)
Neon password, BETTER_AUTH_SECRET, Stripe secret + webhook secret,
RESEND_API_KEY, VAPI_API_KEY, OMNIDIM_WEBHOOK_SECRET — rotate from each
provider's dashboard, then update both .env files. Never paste secrets in
chat; update files directly.
