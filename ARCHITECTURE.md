# ARCHITECTURE SPECIFICATION - AI-SaaS Platform
**Security First** | **Version 1.0** | **Date: 2026-10-28**

---

## R-C-S-B-V Framework

### R - Risk Management
- **Data Classification**: PII (phone, cnic, card) must never appear in logs or frontend responses
- **Threat Model**: External actors, insider threats, prompt injection, vector store poisoning
- **Risk Register**: Maintained in `src/lib/audit_log` table; events: `ADMIN_ACCESS_DENIED`, `IDOR_ATTEMPT`, `SECRET_EXPOSURE`
- **Acceptance Criteria**: Zero critical findings in third-party security audit

### C - Compliance
- **GDPR/CCPA**: Row-level security (Neon RLS) + user-erasable data trail via `deletion_requests` table
- **SOC 2 Type II**: Audit logging, access controls, encryption at rest/in transit
- **Retention Policy**: Logs retained 90 days; deletion requests processed within 30 days
- **Compliance Gates**: 
  1. Data localization check (Neon region matches user region)
  2. Consent capture before data persistence
  3. Data portability export format validation

### S - Security Controls
- **Authentication**: Better Auth with JWT 15m access / 7d refresh via `jose`; httpOnly cookie; `sameSite: 'lax'`
- **Authorization**: `/admin/*` routes protected by `role=admin` + JWT verify middleware; client JWT **cannot** access admin
- **Secret Management**: All keys via env vars; `.gitignore` excludes `.env`; `git ls-files .env` returns empty
- **Input Sanitization**: `sanitize_text_input()` on all free-text before DB/write; prompt injection detection
- **Encryption**: TLS 1.3 for all HTTP; `pgvector` extension with `vector(1024)`; Neon RLS policies

### B - Best Practices
- **Code Quality**: `npm run typecheck` passes; `npm run lint` passes; Prettier formatted
- **Observability**: Structured logs (no PII); metrics: request duration, error rate, token usage
- **CI/CD**: `npm run build` → exit 0; `npm run test` → coverage ≥ 80%; security scan: `npm audit --audit-level=high`
- **Backup/Restore**: Neon point-in-time recovery; daily Neon snapshot; `pg_dump` verified monthly

### V - Validation
- **Test Suite**: 5 integration tests minimum per critical path (booking, auth, RAG, billing)
- **Penetration Testing**: External scan quarterly; internal review on every code change
- **Performance Benchmarks**: RAG query ≤ 5s for top-5 results; booking API ≤ 500ms under load
- **Approval Gates**: 
  1. **Code Review**: 2 senior engineers + security champion sign-off
  2. **Security Review**: No critical/high findings in PR description
  3. **Final Accept**: Product owner signs off on UX + security posture

---

## 9 Squads (Domain Teams)

Each squad owns a domain with full-stack responsibility:

1. **Auth Squad** — Better Auth config, JWT, sessions, social login
2. **RAG Squad** — Embedding pipeline, vector store, semantic search, relevance
3. **Booking Squad** — Class/slot scheduling, capacity, concurrency, scarcity
4. **Payments Squad** — Stripe integration, webhooks, Neon transaction, receipts
5. **Client Squad** — Client JWT, namespace isolation, profile/dashboard
6. **Admin Squad** — Admin routes, role checks, audit logging, reporting
7. **UI Squad** — React components, shadcn/ui, accessibility, responsive
8. **Infra Squad** — Neon, Redis, Docker, CI/CD, environment configuration
9. **AI Ops Squad** — Prompt injection detection, token counting, cost monitoring, fallback

---

## 3 Gates (Security First)

### Gate 1: Secret Sanitization
- [ ] No hardcoded `sk-`, `OPENAI_API_KEY`, `COHERE_API_KEY`, `STRIPE_SECRET`, `JWT_SECRET`
- [ ] `.gitignore` excludes `.env`; `git ls-files .env` returns empty
- [ ] `grep -rn "sk_-" src/` returns zero matches in source files

### Gate 2: Client/Admin Isolation
- [ ] `/admin/*` routes: Better Auth + `role=admin` + JWT verify middleware
- [ ] Client JWT **cannot** access `/admin/*` endpoints (403 on role mismatch)
- [ ] `/client/*` or `/account/*` uses client JWT only; namespace isolation (`client_{id}` or Neon RLS `client_id = auth.uid()`)
- [ ] IDOR test passes: `clientA` cannot fetch `clientB`'s data by changing `?userId=` or `?bookingId=`

### Gate 2: Auth Confidentiality
- [ ] JWT: 15m access / 7d refresh via `jose`; httpOnly cookie; `sameSite: 'lax'`
- [ ] No PII (phone, cnic, card) in logs or frontend response
- [ ] `console.error` does not leak request body/query parameters

---

## SQUAD RESPONSIBILITIES SUMMARY

| Squad | Key Files | Primary Focus |
|-------|-----------|---------------|
| Auth | `src/lib/auth.ts`, `src/lib/admin.ts`, `src/middleware.ts` | Session management, role checks, middleware |
| RAG | `src/backend/routers/chat.py`, `src/backend/services/rag_agent.py`, `src/backend/database.py` | Embeddings, pgvector search, prompt injection |
| Booking | `src/app/api/bookings/route.ts`, `src/lib/rate-limit.ts` | Capacity, concurrency, scarcity alerts |
| Payments | `src/app/api/checkout/route.ts`, `src/backend/main.py`, `src/backend/security.py` | Stripe, Neon, webhook integrity |
| Client | `src/app/dashboard/page.tsx`, `src/lib/auth-client.ts` | Profile, dashboard, own-data-only |
| Admin | `src/app/admin/`, `src/lib/admin.ts` | Admin panels, leads, members, bookings |
| UI | `src/components/ui/`, `src/components/sections/` | shadcn/ui, responsive, no `CardMedia` missing |
| Infra | `next.config.ts`, `DATABASE_URL`, `package.json` | Env, bundling, scripts |
| AI Ops | `src/lib/token-count.ts`, `src/security.py` | Token limits, cost monitoring, fallbacks |

---

## GATE ENFORCEMENT

**No work begins without Gate 1 (Secret Sanitization) passing.**
No work begins without Gate 2 (Client/Admin Isolation) passing.
All new files must reference this Architecture.md in their first comment block.

---
*Document generated by AI-SaaS Security Auditor on 2026-10-28*
*Verdict: Authority established. Phase 1 Security First audit can now commence file-by-file.*