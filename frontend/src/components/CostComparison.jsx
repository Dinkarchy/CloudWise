import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { IndianRupee } from 'lucide-react';

export default function CostComparison({ costs }) {
  if (!costs) return null;

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <IndianRupee className="h-5 w-5 text-emerald-400" />
          <h2 className="text-base font-semibold text-white">
            Monthly Cost Comparison (30 Days / 720 Hours)
          </h2>
        </div>
        <span className="text-xs text-slate-400">
          IaaS Tier: <strong className="text-slate-200">{costs.selectedIaasTier}</strong>
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {costs.options.map((opt) => {
          const isCheapest = opt.id === costs.cheapestOptionId;
          return (
            <div
              key={opt.id}
              className={`rounded-lg border p-4 transition ${
                isCheapest
                  ? 'border-emerald-500/50 bg-emerald-950/20'
                  : 'border-slate-800 bg-slate-950/60'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-medium text-slate-200">{opt.name}</h3>
                {isCheapest && (
                  <span className="shrink-0 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                    BEST
                  </span>
                )}
              </div>
              <div className="mt-2 text-xl font-bold text-white">
                ₹{opt.totalCost.toLocaleString('en-IN')}
                <span className="text-xs font-normal text-slate-400">/mo</span>
              </div>
              <div className="mt-3 space-y-1 border-t border-slate-800/80 pt-2 text-xs text-slate-400">
                <div className="flex justify-between">
                  <span>Compute</span>
                  <span className="text-slate-200">₹{opt.computeCost.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Storage</span>
                  <span className="text-slate-200">₹{opt.storageCost.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Transfer</span>
                  <span className="text-slate-200">₹{opt.transferCost.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={costs.options} margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                borderColor: '#334155',
                borderRadius: '8px',
                color: '#f8fafc',
              }}
              formatter={(value) => `₹${Number(value).toLocaleString('en-IN')}`}
            />
            <Legend wrapperStyle={{ fontSize: '12px', color: '#cbd5e1' }} />
            <Bar dataKey="computeCost" name="Compute" stackId="a" fill="#6366f1" />
            <Bar dataKey="storageCost" name="Storage" stackId="a" fill="#0ea5e9" />
            <Bar dataKey="transferCost" name="Transfer" stackId="a" fill="#10b981" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
