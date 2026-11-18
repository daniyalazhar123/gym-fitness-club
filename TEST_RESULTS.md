# Test Results — AURA FITNESS

Branch `repair/baseline-20261117`. All commands run from the repo root.

## Baseline (pre-repair)
| Gate | Result |
|---|---|
| `npm run typecheck` | exit 2 — 13 errors, 9 files |
| `npm run lint` | exit 1 — 6 errors, 2 warnings |
| `npm run build` | exit 1 — 27 errors, 10 files (Button API break) |

## Final (post-repair)
| Gate | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | exit 0 — zero errors |
| Lint | `npm run lint` | exit 0 — zero errors, zero warnings |
| Build | `npm run build` | exit 0 — all 24 routes prerendered/compiled |
| Unit tests (TS) | `npm test` | 7/7 pass (node:test, request-ip.ts) |
| Python compile | `python -m py_compile …` | exit 0 (main, config, database, security, routers, services) |
| Unit tests (Py) | `backend\venv\Scripts\python.exe -m unittest discover backend/tests` | 5/5 pass (webhook signature helpers incl. replay rejection) |
| Stripe signature path | `backend/tests/test_signatures.py` (5/5) | manual verifier: valid accepted, invalid + wrong secret + replay rejected; SDK `construct_event` path in `main.py` verified by code review only (not unit-tested) |
| FastAPI import | `import main` (stubbed AI keys, process-only) | 9 routes registered |

## Not yet verified at runtime (requires running services)
- Live `npm run dev` + `uvicorn` end-to-end flows (checkout → webhook →
  membership, newsletter email delivery, chatbot Q&A) — need running
  Postgres + configured keys; follow DEPLOYMENT_PLAN.md checklist.
- These are covered by unit tests where possible; everything else is marked
  FIXED IN CODE in SECURITY_REMEDIATION.md.

## Artifacts (gitignored)
build-log.txt, tc-baseline.txt, lint-baseline.txt, tc-*.txt, lint-*.txt,
build-*.txt, eslint-*.txt, verify-*.txt

## Post-audit test run (Nov 18 2026)
- `npx tsc --noEmit` — exit 0
- `npm run lint` — exit 0, 0 warnings
- `npm test` — 7/7 (node:test, request-ip security behavior)
- `npm run build` — exit 0
- py_compile — exit 0
- backend unittest — 12/12: test_signatures (5), test_api_key_auth (4,
  new: missing→403, invalid→403, valid→accepted, empty-config→503),
  test_model_validation (3, new: valid model passes, missing model raises
  RuntimeError, unreachable catalog warns without raising)
- FastAPI app imports cleanly (stub AI keys, no DB connection)
