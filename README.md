# CloudWise — Cloud Service-Model & Cost Advisor

CloudWise is a full-stack cloud architecture and cost-modeling advisor built for college hackathon workloads. It recommends the optimal **Service Model** (IaaS, PaaS, SaaS) and **Deployment Model** (Public, Private, Hybrid, Community), compares monthly costs across 5 infrastructure options, simulates 24-hour elastic scaling with a 1-hour scale-up delay, and persists/compares scenarios in Supabase.

## Architecture

```mermaid
flowchart LR
  User["Browser (React + Vite + Tailwind + Recharts)"] -->|REST JSON| API["Express API (Node.js)"]
  API --> Engine["Calculation & Recommendation Engine"]
  API -->|"@supabase/supabase-js"| DB["Supabase PostgreSQL (scenarios)"]
```

## Official System Parameters

All parameters are centralized in `backend/src/config/parameters.js`:
- **Target utilization:** 70% | **Min instances:** 1 | **Scale-up delay:** 1 hour
- **Billing:** 720 hours / 30 days
- **IaaS:** Small ₹4/h (100 req/s), Medium ₹8/h (200 req/s), Large ₹16/h (400 req/s)
- **Reserved IaaS:** 40% discount, billed for all 720 hours
- **PaaS:** ₹6/h/instance (150 req/s) | **SaaS:** ₹150/user/month
- **Storage:** ₹2/GB-month | **Data transfer out:** ₹5/GB
- **On-premise:** ₹2,40,000 one-time amortized over 36 months + ₹3,000/month maintenance

## Local Setup

### 1. Database (Supabase)
1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run `supabase/schema.sql`.
3. Copy your `SUPABASE_URL` and `SUPABASE_ANON_KEY`.

### 2. Backend
```bash
cd backend
cp ../.env.example .env   # Fill in SUPABASE_URL and SUPABASE_ANON_KEY
npm install
npm test                  # Run automated unit tests
npm run dev               # Starts on http://localhost:5000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev               # Starts on http://localhost:5173
```

## Deployment

- **Backend (Render):** Connect the repo using `render.yaml`, set `CORS_ORIGIN`, `SUPABASE_URL`, and `SUPABASE_ANON_KEY`.
- **Frontend (Vercel):** Set root directory to `frontend`, add `VITE_API_URL` pointing to your Render backend URL. `frontend/vercel.json` handles SPA routing.
