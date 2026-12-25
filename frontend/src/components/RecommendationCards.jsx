import { CheckCircle2, Layers, Shield } from 'lucide-react';

export default function RecommendationCards({ recommendation, costs }) {
  if (!recommendation) return null;

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-indigo-400">
            <Layers className="h-4 w-4" />
            Recommended Service Model
          </div>
          {costs && (
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/30">
              Cheapest: {costs.cheapestOptionName} (₹{costs.cheapestTotalCost.toLocaleString('en-IN')}/mo)
            </span>
          )}
        </div>
        <div className="mt-2 text-2xl font-bold text-white">
          {recommendation.serviceModel}
        </div>
        <ul className="mt-3 space-y-2">
          {recommendation.serviceReasons.map((reason, idx) => (
            <li key={idx} className="flex items-start gap-2 text-sm text-slate-300">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-sky-400">
          <Shield className="h-4 w-4" />
          Recommended Deployment Model
        </div>
        <div className="mt-2 text-2xl font-bold text-white">
          {recommendation.deploymentModel} Cloud
        </div>
        <ul className="mt-3 space-y-2">
          {recommendation.deploymentReasons.map((reason, idx) => (
            <li key={idx} className="flex items-start gap-2 text-sm text-slate-300">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
