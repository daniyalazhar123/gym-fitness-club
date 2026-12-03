# CONSTITUTION — AURA FITNESS

## 1. Project Name & One-Line Purpose

**Project Name:** AURA FITNESS

**One-Line Purpose:** A premium fitness club SaaS where members sign up, choose a membership tier, pay via Stripe, book classes, manage their dashboard, and admins oversee leads, bookings, memberships, and newsletter subscribers.

---

## 2. Final Tech Stack — And Why

| Layer | Technology | Why |
|-------|-----------|-----|
| Frontend | Next.js 16 (App Router) + React 19 | Full-stack React framework with server components, file-based routing, and zero-config deployment |
| Styling | Tailwind CSS + shadcn/ui | Utility-first CSS with accessible, reusable Radix-based components |
| Auth | Better Auth | Full-featured auth with email/password, JWT sessions, roles, and built-in PostgreSQL adapter |
| Backend | FastAPI (Python) | RAG chatbot (Cohere embeddings + Groq LLM) and Stripe webhook processing |
| Database | Neon Postgres (serverless) | Serverless PostgreSQL with pgvector extension for vector search; shared by Next.js and FastAPI |
| Payments | Stripe | Subscription checkout, webhooks, customer portal, and membership lifecycle management |
| Email | Resend | Transactional email for password reset, newsletter double opt-in, and confirmations |
| Vector Search | pgvector | Native vector similarity search inside Postgres for the RAG knowledge base |
| Hosting (Frontend) | Vercel | Native Next.js support, edge functions, preview deployments |
| Hosting (Backend) | Google Cloud Run | Containerized FastAPI service for RAG agent and webhooks |

**Stack Rationale:** Next.js + Better Auth + Neon Postgres keeps the full-stack surface on one language (TypeScript) with a single database, while FastAPI isolates the Python AI/ML workload (embeddings, LLM, vector search) that Node.js is not optimized for. Stripe handles all payment complexity securely off-server.

---

## 3. Hard Rules

1. **NEVER hardcode secrets / .env / passwords in code.** All secrets must use `process.env.KEY_NAME` placeholders. Real keys live only in `.env` (root) and `backend/.env`, both excluded from git via `.gitignore`. User will add real keys themselves.
2. **NEVER delete a major file without explicit user permission.** Major files include source files, configuration files, database scripts, and documentation.
3. **NEVER start building without verification.** Every task must be shown to the user and approved before moving to the next task. No batch-building.
4. **NEVER expose server-only secrets to the browser.** Only `NEXT_PUBLIC_*` prefixed variables may be used in client components.
5. **NEVER log PII.** Phone numbers, emails, card numbers, and CNICs must be masked before any log output.

---

## 4. Design Rules

**Colors (from `src/config/demo-data.ts` themeConfig):**
- Primary: `#F97316` (orange-500)
- Primary Foreground: `#0F172A` (slate-900)
- Secondary: `#FB923C` (orange-400)
- Accent: `#22C55E` (green-500)
- Background: `#0F172A` (slate-900, dark mode)
- Card: `#1E293B` (slate-800)
- Border: `#334155` (slate-700)
- Destructive: `#EF4444` (red-500)

**Fonts:**
- Display: Barlow Condensed (headings, hero)
- Body: Barlow (UI text, paragraphs)
- Mono: JetBrains Mono (codes, IDs, technical data)

**Button Style:**
- Rounded corners (`var(--radius-button)` = 12px)
- Variants: primary, outline, ghost, destructive, secondary, link
- Sizes: sm, default, lg, xl, icon
- `fullWidth` prop for block-level buttons
- Hover and press scale transitions

**Spacing:**
- Base unit: 4px
- Container padding: 24px (mobile), 32px (desktop)
- Standard section padding: lg/xl variants

**General Design Principles:**
- Dark mode first (background `#0F172A`)
- Glass-morphism cards with subtle borders
- Framer Motion animations for page transitions and reveals
- Responsive: mobile-first, breakpoint at md (768px)

---

## 5. Folder Structure

```
AURA FITNESS/
├── .env                          (local secrets, gitignored)
├── .env.example                  (env contract template, tracked)
├── .gitignore
├── AGENTS.md                     (Next.js agent rules)
├── ARCHITECTURE.md               (security-first architecture spec)
├── CONSTITUTION.md               (this file — project constitution)
├── BLUEPRINT.md                  (project blueprint)
├── package.json
├── next.config.ts
├── tsconfig.json
├── eslint.config.mjs
├── postcss.config.mjs
├── prettier.config.js
├── components.json
├── DEPLOYMENT_PLAN.md
├── ENVIRONMENT_SETUP.md
├── PROJECT_STATUS.md
├── REPAIR_PLAN.md
├── REPAIR_PROGRESS.md
├── SECURITY_REMEDIATION.md
├── backend/
│   ├── .env                      (FastAPI secrets, gitignored)
│   ├── .env.example
│   ├── main.py                   (FastAPI app entrypoint)
│   ├── config.py                 (Pydantic settings)
│   ├── database.py               (asyncpg pool, init_db, pgvector)
│   ├── security.py               (CORS, webhook verify, PII masking, API key)
│   ├── llm_check.py              (LLM model validation)
│   ├── requirements.txt
│   ├── routers/
│   │   ├── chat.py               (RAG chat endpoint)
│   │   └── ingest.py             (document ingestion)
│   ├── services/
│   │   ├── embeddings.py         (Cohere embedding client)
│   │   └── rag_agent.py          (RAG agent: embed → retrieve → generate)
│   ├── tests/                    (Python unit tests)
│   └── venv/
├── scripts/
│   └── setup-db.ts               (one-time DB schema initialization)
├── src/
│   ├── app/
│   │   ├── layout.tsx            (root layout, fonts, metadata)
│   │   ├── page.tsx              (Home page)
│   │   ├── template.tsx
│   │   ├── globals.css
│   │   ├── about/
│   │   ├── admin/                (admin dashboard + sub-pages)
│   │   ├── api/                  (Next.js API routes)
│   │   │   ├── account/delete/
│   │   │   ├── admin/            (admin stats, leads, members, etc.)
│   │   │   ├── agent/chat/       (RAG proxy to FastAPI)
│   │   │   ├── auth/[...all]/    (Better Auth handlers)
│   │   │   ├── bookings/         (booking CRUD + availability)
│   │   │   ├── checkout/         (Stripe checkout)
│   │   │   ├── contact/          (contact form)
│   │   │   ├── health/           (health check)
│   │   │   ├── membership/       (membership GET/POST/DELETE)
│   │   │   ├── newsletter/       (newsletter double opt-in)
│   │   │   └── vapi/session/     (voice session gate)
│   │   ├── classes/              (class schedule)
│   │   ├── contact/
│   │   ├── dashboard/            (member dashboard)
│   │   ├── facilities/
│   │   ├── forgot-password/
│   │   ├── join/                 (membership join funnel)
│   │   ├── login/
│   │   ├── membership/           (pricing tiers)
│   │   ├── programs/             (training programs)
│   │   ├── reset-password/
│   │   ├── signup/
│   │   ├── trainers/
│   │   └── privacy/, terms/
│   ├── components/
│   │   ├── admin/                (admin shell layout)
│   │   ├── sections/             (home page sections)
│   │   └── ui/                   (shadcn/ui base components)
│   ├── config/
│   │   ├── demo-data.ts          (all site content: brand, theme, programs, trainers, etc.)
│   │   └── types.ts              (TypeScript interfaces)
│   ├── hooks/
│   ├── lib/
│   │   ├── auth.ts               (Better Auth config, lazy init)
│   │   ├── auth-client.ts        (client-side auth hooks)
│   │   ├── admin.ts              (admin role checks)
│   │   ├── db.ts                 (Neon DB client, schema, queries)
│   │   ├── rate-limit.ts         (Postgres-backed rate limiting)
│   │   ├── request-ip.ts         (client IP extraction)
│   │   ├── booking-events.ts     (booking event outbox)
│   │   ├── utils.ts              (cn helper)
│   │   └── ...
│   ├── proxy.ts
│   ├── styles/
│   └── types/
├── public/
│   └── trainers/                 (trainer images)
└── tests/
    ├── package.json
    └── request-ip.test.ts        (Node.js unit tests)
```

---

## 6. Agent Rules

| Agent No | Agent Name | Responsibility | Skill Set | Reports To |
|----------|-----------|----------------|-----------|------------|
| 1 | Planner Agent | Create Blueprint & Break Tasks | Planning, Task Breakdown | User (Project Owner) |
| 2 | Frontend Agent | UI / Design Only | React, Next.js, Tailwind CSS, shadcn/ui | Planner Agent |
| 3 | Backend Agent | API / Database Only | Node.js, Next.js API Routes, FastAPI, PostgreSQL | Planner Agent |
| 4 | Security Agent | Security Audit Only | Security Check, .env Check, Vulnerability Scan, PII Audit | Planner Agent |
| 5 | Verifier Agent | Verify After Every Task | Testing, Verification, QA | Planner Agent |

**Rule:** Frontend Agent will NOT touch Backend code. Backend Agent will NOT touch Design/UI code. Each agent stays in its own skill set. Cross-agent changes require Planner Agent approval.

---

## 7. Verification Rule

After every step, the agent must:
1. Show the completed work to the user
2. Wait for explicit user permission ("YES, CONTINUE") before starting the next task
3. Never run 5 tasks together — always one at a time
4. Never move forward without showing results and getting approval

**Do NOT write a single line of code until the user says: "YES, START BUILDING"**

---

*Constitution Version 1.0 — Generated by Senior Project Architect*