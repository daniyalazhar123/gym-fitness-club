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
| Stripe verification path | self-test script | construct_event accepts valid, rejects invalid + wrong secret |
| FastAPI import | `import main` (stubbed AI keys, process-only) | 9 routes registered |

## Not yet verified at runtime (requires running services)
- Live `npm run dev` + `uvicorn` end-to-end flows (checkout → webhook →
  membership, newsletter email delivery, chatbot Q&A) — need running
  Postgres + configured keys; follow DEPLOYMENT_PLAN.md checklist.
- These are covered by unit tests where possible; everything else is marked
  FIXED IN CODE in SECURITY_REMEDIATION.md.

## Artifacts (gitignored)
build-log.txt, tc-baseline.txt, lint-baseline.txt, tc-*.txt, lint-*.txt,
build-*.txt, eslint-fix.txt
