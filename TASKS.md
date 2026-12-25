# CloudWise - Implementation Tasks

## Phase 1: Inspect workspace and prepare implementation plan
- [x] Inspect workspace and verify Node.js, npm, git
- [x] Create `TASKS.md`

## Phase 2: Create frontend and backend structure
- [x] Initialize `backend/` (Node.js + Express, Node test runner, dotenv, cors, @supabase/supabase-js)
- [x] Initialize `frontend/` (React + Vite + Tailwind CSS + Recharts + React Router + Lucide React)
- [x] Create root `.gitignore` and `.env.example`

## Phase 3: Implement calculation engine and recommendation logic
- [x] Create centralized `backend/src/config/parameters.js` with all official system parameters
- [x] Implement `backend/src/engine/recommender.js` (Service Model: IaaS/PaaS/SaaS; Deployment Model: Public/Private/Hybrid/Community with explanations)
- [x] Implement `backend/src/engine/costCalculator.js` (On-demand IaaS, Reserved IaaS, PaaS, SaaS, On-premise with compute/storage/transfer breakdown)
- [x] Implement `backend/src/engine/elasticitySimulator.js` (24h simulation, 70% target utilization, min 1 instance, 1-hour scale-up delay, SLA breach detection, fixed peak vs elastic, waste % and money saved)
- [x] Implement Express REST API routes: `POST /api/estimate`, `POST /api/scenarios`, `GET /api/scenarios`, `GET /api/scenarios/:id`, `GET /health`

## Phase 4: Write automated tests for all calculations
- [x] Write unit tests for `recommender.js`, `costCalculator.js`, `elasticitySimulator.js`
- [x] Write edge-case tests (0 traffic, spike traffic, 1-hour scale-up delay, SLA breach, reserved vs on-demand, on-premise amortization)
- [x] Run all backend tests and verify 100% pass (7/7 passing)

## Phase 5: Implement frontend dashboard and workload form
- [x] Set up dark navy/charcoal theme, layout, navigation (Dashboard, Scenarios, Compare, How We Decide)
- [x] Implement Workload Input Form (users, 24 hourly traffic values, preset traffic templates, storage GB, data-out GB, OS-level control, campus data residency)
- [x] Implement Recommendation Cards with clear explanations
- [x] Implement "How We Decide" page

## Phase 6: Implement cost comparison and scaling charts
- [x] Implement Cost Comparison Cards & Recharts BarChart (5 infrastructure options, compute/storage/transfer breakdown)
- [x] Implement Elasticity Simulator Panel & Recharts ComposedChart/BarChart (24h traffic vs capacity, instances, SLA breaches, fixed peak vs elastic, waste % & savings)

## Phase 7: Integrate Supabase and scenario management
- [x] Create `supabase/schema.sql` for `scenarios` table
- [x] Integrate Supabase client in backend (with clear 503 error when env vars are not yet configured)
- [x] Implement Save Scenario, Shareable URL (`/scenarios/:id`), Scenario List, and Side-by-Side Scenario Comparison

## Phase 8: Test complete application end to end
- [x] Test `GET /health` (`supabaseConfigured: true`) and `POST /api/estimate` against live Express server
- [x] Verify `POST /api/scenarios`, `GET /api/scenarios`, `GET /api/scenarios/:id`, invalid `400`, not-found `404`, and persistence across backend restart (`id: 7280b1d4-055f-48c8-aac1-f735fb0f5d13`)
- [x] Run frontend production build (`npm run build`)

## Phase 9: Fix errors and verify all mandatory features
- [x] Verify all mandatory features against requirements

## Phase 10: Prepare deployment configurations, README, .env.example and architecture diagram
- [x] Add `frontend/vercel.json` and `render.yaml`
- [x] Write comprehensive `README.md` with architecture diagram (Mermaid), setup, Supabase schema instructions, and deployment guide

---

## Functional Audit Results

### Priority 1 — Elasticity Simulator
- **24-hour traffic curve & hourly instance requirements**: **PASS** — `simulateElasticity` in `backend/src/engine/elasticitySimulator.js` computes `max(1, ceil(req / (capacity * 0.70)))` across all 24 hours.
- **Fixed peak vs elastic provisioning**: **PASS** — Computes `monthlyFixedPeakCost` (`peakRequiredInstances * 24 * 30 * hourlyRate`) vs `monthlyElasticCost` (`sum(provisioned) * 30 * hourlyRate`).
- **One-hour scale-up delay & SLA breach detection**: **PASS** — Verified by unit test (`Enforces 1-hour scale-up delay and detects SLA breach`, `slaBreachHours: [1]`).
- **Waste % & money saved**: **PASS** — Verified by unit test (`moneySaved > 0`, `wastePercentage > 0`).
- **Edge cases (zero traffic & sudden spike)**: **PASS** — Verified by unit tests (`24` instance-hours/day at `0` traffic; spike `50 -> 250` triggers 1h delay + SLA breach).

### Priority 2 — Scenario Comparison
- **Create & save two distinct scenarios in Supabase**: **PASS** — Scenario 1 (`7280b1d4-055f-48c8-aac1-f735fb0f5d13`, `PaaS / Public`) and Scenario 2 (`479f3ef1-312c-41e7-9aed-1e790e7ae16f`, `IaaS / Private`, cheapest `PaaS (Managed)` `₹7,940/mo`). `GET /api/scenarios` returned `TOTAL_SCENARIOS: 2`.
- **Side-by-side comparison UI**: **PASS** — `ComparePage.jsx` renders side-by-side comparison table for any two saved scenarios.

### Priority 3 — Recommendation & Cost Engine
- **Service models (IaaS, PaaS, SaaS) & Deployment models (Public, Private, Hybrid, Community)**: **PASS** — Implemented in `backend/src/engine/recommender.js` with explanations; `IaaS`, `PaaS`, `SaaS`, `Public`, `Private`, `Hybrid` covered by unit tests.
- **Official rate-card & 30-day/720-hour billing**: **PASS** — Centralized in `backend/src/config/parameters.js`; all 5 cost options (On-demand IaaS, Reserved IaaS 40% discount * 720h, PaaS, SaaS, On-Premise ₹2,40,000/36 + ₹3,000) and separate compute/storage/transfer breakdowns verified by unit test.

### Priority 4 — General Quality
- **Frontend navigation, error states & responsive layout**: **PASS** — `Navbar.jsx`, `DashboardPage.jsx`, `ScenariosPage.jsx`, `ComparePage.jsx`, `HowWeDecidePage.jsx` use responsive Tailwind grids and explicit loading/empty/error states.
- **API validation & response structures**: **PASS** — `POST /api/scenarios` returns `400` on invalid input; `GET /api/scenarios/:id` returns `404` on missing UUID.
- **Automated tests & production build**: **PASS** — `npm test` (`7/7` passing) and `npm run build` (`vite build`, `0` errors).

---

## Deployment Preparation Checklist
- [x] Frontend API URLs use `import.meta.env.VITE_API_URL` (`frontend/src/api.js`)
- [x] Vercel SPA routing configured (`frontend/vercel.json`)
- [x] Render web service configured (`render.yaml`, `rootDir: backend`, `startCommand: npm start`)
- [x] CORS configured via `process.env.CORS_ORIGIN` (`backend/src/app.js`)
- [x] Secrets excluded from Git (`.gitignore` excludes `.env`, `node_modules/`)
- [x] `GET /health` updated with `roll_no: "2500321540059"`, `problem: 2`, and dynamic `commit` (`RENDER_GIT_COMMIT` or `git rev-parse --short HEAD`)
- [ ] **Blocker before deploy**: Initialize Git (`git init`, `git add .`, `git commit`) and push to GitHub so `commit` is populated and Render/Vercel can connect to the repository.
