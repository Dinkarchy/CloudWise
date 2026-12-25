import { useEffect, useState } from 'react';
import { GitCompare, AlertCircle } from 'lucide-react';
import { api } from '../api';

export default function ComparePage() {
  const [scenarios, setScenarios] = useState([]);
  const [leftId, setLeftId] = useState('');
  const [rightId, setRightId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getScenarios()
      .then((data) => {
        setScenarios(data);
        if (data.length >= 2) {
          setLeftId(data[0].id);
          setRightId(data[1].id);
        } else if (data.length === 1) {
          setLeftId(data[0].id);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const left = scenarios.find((s) => s.id === leftId);
  const right = scenarios.find((s) => s.id === rightId);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <GitCompare className="h-5 w-5 text-indigo-400" />
        <h1 className="text-xl font-bold text-white">Compare Scenarios Side by Side</h1>
      </div>

      {loading && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
          Loading scenarios...
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && scenarios.length < 2 && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
          Save at least two scenarios to compare them side by side.
        </div>
      )}

      {!loading && !error && scenarios.length >= 2 && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-400">Scenario A</label>
              <select
                value={leftId}
                onChange={(e) => setLeftId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
              >
                {scenarios.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-400">Scenario B</label>
              <select
                value={rightId}
                onChange={(e) => setRightId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
              >
                {scenarios.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {left && right && (
            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/70">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-800 bg-slate-950/60 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Metric</th>
                    <th className="px-4 py-3 text-indigo-300">{left.name}</th>
                    <th className="px-4 py-3 text-sky-300">{right.name}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-300">
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-400">Service Model</td>
                    <td className="px-4 py-3">{left.recommendation?.serviceModel}</td>
                    <td className="px-4 py-3">{right.recommendation?.serviceModel}</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-400">Deployment Model</td>
                    <td className="px-4 py-3">{left.recommendation?.deploymentModel}</td>
                    <td className="px-4 py-3">{right.recommendation?.deploymentModel}</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-400">Users / Storage</td>
                    <td className="px-4 py-3">
                      {left.workload?.users} users / {left.workload?.storageGb} GB
                    </td>
                    <td className="px-4 py-3">
                      {right.workload?.users} users / {right.workload?.storageGb} GB
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-400">Cheapest Option</td>
                    <td className="px-4 py-3 text-emerald-300">
                      {left.costs?.cheapestOptionName} (₹
                      {left.costs?.cheapestTotalCost?.toLocaleString('en-IN')}/mo)
                    </td>
                    <td className="px-4 py-3 text-emerald-300">
                      {right.costs?.cheapestOptionName} (₹
                      {right.costs?.cheapestTotalCost?.toLocaleString('en-IN')}/mo)
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-400">Elastic Savings</td>
                    <td className="px-4 py-3">
                      ₹{left.elasticity?.moneySaved?.toLocaleString('en-IN')}/mo (
                      {left.elasticity?.wastePercentage}% waste)
                    </td>
                    <td className="px-4 py-3">
                      ₹{right.elasticity?.moneySaved?.toLocaleString('en-IN')}/mo (
                      {right.elasticity?.wastePercentage}% waste)
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-400">SLA Breaches</td>
                    <td className="px-4 py-3">{left.elasticity?.slaBreachCount}</td>
                    <td className="px-4 py-3">{right.elasticity?.slaBreachCount}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
