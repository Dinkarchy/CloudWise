import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, ExternalLink, Copy, Check, AlertCircle } from 'lucide-react';
import { api } from '../api';

export default function ScenariosPage() {
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    api
      .getScenarios()
      .then(setScenarios)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const copyLink = (id) => {
    const url = `${window.location.origin}/scenarios/${id}`;
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bookmark className="h-5 w-5 text-indigo-400" />
          <h1 className="text-xl font-bold text-white">Saved Scenarios</h1>
        </div>
        <Link
          to="/compare"
          className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm font-medium text-slate-200 hover:bg-slate-700"
        >
          Compare Scenarios
        </Link>
      </div>

      {loading && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
          Loading saved scenarios...
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && scenarios.length === 0 && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
          No scenarios saved yet. Run an estimate on the Dashboard and click{' '}
          <strong className="text-slate-200">Save Scenario</strong>.
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {scenarios.map((s) => (
          <div
            key={s.id}
            className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 transition hover:border-slate-700"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-white">{s.name}</h2>
                <p className="text-xs text-slate-500">
                  {new Date(s.created_at).toLocaleString()}
                </p>
              </div>
              <span className="rounded bg-indigo-500/20 px-2 py-0.5 text-xs font-medium text-indigo-300">
                {s.recommendation?.serviceModel} / {s.recommendation?.deploymentModel}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-slate-400">
              <div>
                Users: <strong className="text-slate-200">{s.workload?.users}</strong>
              </div>
              <div>
                Storage: <strong className="text-slate-200">{s.workload?.storageGb} GB</strong>
              </div>
              <div>
                Best:{' '}
                <strong className="text-emerald-300">
                  ₹{s.costs?.cheapestTotalCost?.toLocaleString('en-IN')}/mo
                </strong>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <Link
                to={`/scenarios/${s.id}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open
              </Link>
              <button
                type="button"
                onClick={() => copyLink(s.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
              >
                {copiedId === s.id ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedId === s.id ? 'Copied' : 'Share URL'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
