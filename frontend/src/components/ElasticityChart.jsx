import {
  ComposedChart,
  Area,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { Activity, AlertTriangle, TrendingDown } from 'lucide-react';

export default function ElasticityChart({ elasticity }) {
  if (!elasticity) return null;

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-sky-400" />
          <h2 className="text-base font-semibold text-white">
            24-Hour Elasticity Simulation (70% Target Utilization, 1h Scale-Up Delay)
          </h2>
        </div>
        {elasticity.slaBreachCount > 0 ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-3 py-1 text-xs font-medium text-rose-300 ring-1 ring-rose-500/30">
            <AlertTriangle className="h-3.5 w-3.5" />
            {elasticity.slaBreachCount} SLA Breach{elasticity.slaBreachCount > 1 ? 'es' : ''} (Hours:{' '}
            {elasticity.slaBreachHours.join(', ')})
          </span>
        ) : (
          <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/30">
            0 SLA Breaches
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5">
          <div className="text-xs text-slate-400">Fixed Peak Cost</div>
          <div className="mt-1 text-lg font-bold text-white">
            ₹{elasticity.monthlyFixedPeakCost.toLocaleString('en-IN')}/mo
          </div>
          <div className="text-[11px] text-slate-500">
            {elasticity.peakRequiredInstances} instances × 24h
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5">
          <div className="text-xs text-slate-400">Elastic Cost</div>
          <div className="mt-1 text-lg font-bold text-indigo-300">
            ₹{elasticity.monthlyElasticCost.toLocaleString('en-IN')}/mo
          </div>
          <div className="text-[11px] text-slate-500">
            {elasticity.elasticInstanceHoursPerDay} instance-hrs/day
          </div>
        </div>

        <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 p-3.5">
          <div className="flex items-center gap-1 text-xs text-emerald-300">
            <TrendingDown className="h-3.5 w-3.5" />
            Money Saved
          </div>
          <div className="mt-1 text-lg font-bold text-emerald-300">
            ₹{elasticity.moneySaved.toLocaleString('en-IN')}/mo
          </div>
          <div className="text-[11px] text-emerald-400/70">vs Fixed Peak</div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5">
          <div className="text-xs text-slate-400">Fixed Peak Waste</div>
          <div className="mt-1 text-lg font-bold text-amber-300">
            {elasticity.wastePercentage}%
          </div>
          <div className="text-[11px] text-slate-500">Idle capacity avoided</div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="h-64 w-full">
          <div className="mb-2 text-xs font-medium text-slate-400">
            Traffic (req/s) vs Provisioned Capacity (req/s)
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={elasticity.hourlyBreakdown}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 10 }} interval={2} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '8px',
                  color: '#f8fafc',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Area
                type="monotone"
                dataKey="provisionedCapacity"
                name="Provisioned Capacity (req/s)"
                fill="#0ea5e9"
                fillOpacity={0.18}
                stroke="#0ea5e9"
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="traffic"
                name="Incoming Traffic (req/s)"
                stroke="#f59e0b"
                strokeWidth={2}
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="h-64 w-full">
          <div className="mb-2 text-xs font-medium text-slate-400">
            Required vs Provisioned Instances (1h Scale-Up Delay)
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={elasticity.hourlyBreakdown}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 10 }} interval={2} />
              <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '8px',
                  color: '#f8fafc',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="requiredInstances" name="Required Instances" fill="#6366f1" />
              <Bar dataKey="provisionedInstances" name="Provisioned Instances" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
