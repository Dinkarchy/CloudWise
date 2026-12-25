import { BookOpen, Cpu, ShieldCheck, Calculator } from 'lucide-react';

export default function HowWeDecidePage() {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="flex items-center gap-2 text-indigo-400">
          <BookOpen className="h-5 w-5" />
          <h1 className="text-xl font-bold text-white">How CloudWise Decides</h1>
        </div>
        <p className="mt-2 text-sm text-slate-300">
          CloudWise uses deterministic, transparent engineering rules and official billing
          parameters to recommend the best-fit cloud service model, deployment model, and
          provisioning strategy.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-indigo-300">
            <Cpu className="h-4 w-4" />
            Service Model Rules (IaaS / PaaS / SaaS)
          </div>
          <ul className="mt-3 space-y-3 text-sm text-slate-300">
            <li>
              <strong className="text-white">IaaS:</strong> Recommended whenever{' '}
              <code>OS-level control</code> is required (custom kernel modules, system daemons, or
              specialized OS packages).
            </li>
            <li>
              <strong className="text-white">SaaS:</strong> Recommended when OS control is not
              needed, peak traffic is ≤ 50 req/s, storage ≤ 500 GB, and users &gt; 0. Eliminates
              infrastructure management.
            </li>
            <li>
              <strong className="text-white">PaaS:</strong> Recommended for higher-traffic or
              storage-intensive workloads without OS-level control requirements, offering managed
              elastic scaling.
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-sky-300">
            <ShieldCheck className="h-4 w-4" />
            Deployment Model Rules
          </div>
          <ul className="mt-3 space-y-3 text-sm text-slate-300">
            <li>
              <strong className="text-white">Private Cloud:</strong> Campus data residency is
              required and traffic is steady (peak ≤ 200 req/s and burst ratio ≤ 2.5×).
            </li>
            <li>
              <strong className="text-white">Hybrid Cloud:</strong> Campus data residency is
              required, but high peaks (&gt; 200 req/s) or bursty traffic (&gt; 2.5×) benefit from
              public cloud bursting.
            </li>
            <li>
              <strong className="text-white">Community Cloud:</strong> No single-campus lock-in,
              moderate-to-large academic user base (200–1000 users, ≥ 500 GB storage, peak ≤ 150
              req/s) shared across partner institutions.
            </li>
            <li>
              <strong className="text-white">Public Cloud:</strong> Default for elastic workloads
              without campus data residency constraints.
            </li>
          </ul>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
          <Calculator className="h-4 w-4" />
          Official Cost & Elasticity Formulas
        </div>
        <div className="mt-3 grid grid-cols-1 gap-4 text-sm text-slate-300 sm:grid-cols-2">
          <div className="space-y-1.5">
            <p>
              <strong className="text-white">Required Instances:</strong>{' '}
              <code>max(1, ceil(requests / (capacity × 0.70)))</code>
            </p>
            <p>
              <strong className="text-white">Scale-Up Delay:</strong> 1 hour (scale-down is
              immediate; SLA breach occurs if traffic &gt; provisioned × capacity).
            </p>
            <p>
              <strong className="text-white">Billing Period:</strong> 30 days (720 hours/month).
            </p>
          </div>
          <div className="space-y-1.5">
            <p>
              <strong className="text-white">IaaS Tiers:</strong> Small ₹4/h (100 req/s), Medium
              ₹8/h (200 req/s), Large ₹16/h (400 req/s).
            </p>
            <p>
              <strong className="text-white">Reserved IaaS:</strong> 40% discount, billed for all
              720 hours at peak instances.
            </p>
            <p>
              <strong className="text-white">PaaS / SaaS / On-Prem:</strong> PaaS ₹6/h (150 req/s),
              SaaS ₹150/user/mo, On-Prem ₹2,40,000 ÷ 36 + ₹3,000/mo. Storage ₹2/GB, Transfer
              ₹5/GB.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
