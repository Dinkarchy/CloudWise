import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Check, Copy, AlertCircle } from 'lucide-react';
import { api } from '../api';
import WorkloadForm from '../components/WorkloadForm';
import RecommendationCards from '../components/RecommendationCards';
import CostComparison from '../components/CostComparison';
import ElasticityChart from '../components/ElasticityChart';

const DEFAULT_WORKLOAD = {
  users: 250,
  hourlyTraffic: [
    15, 10, 10, 10, 15, 25, 45, 85, 140, 180, 210, 220,
    190, 215, 230, 220, 195, 160, 110, 75, 50, 35, 25, 20,
  ],
  storageGb: 250,
  dataOutGb: 100,
  osControlRequired: false,
  campusDataResidency: false,
};

export default function DashboardPage() {
  const { id } = useParams();
  const [workload, setWorkload] = useState(DEFAULT_WORKLOAD);
  const [presets, setPresets] = useState([]);
  const [result, setResult] = useState(null);
  const [scenarioTitle, setScenarioTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savedUrl, setSavedUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api.getPresets().then((data) => setPresets(data.presets || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (id) {
      setLoading(true);
      setError('');
      api
        .getScenarioById(id)
        .then((scenario) => {
          setScenarioTitle(scenario.name);
          setWorkload(scenario.workload);
          setResult({
            workload: scenario.workload,
            recommendation: scenario.recommendation,
            costs: scenario.costs,
            elasticity: scenario.elasticity,
          });
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    } else {
      setScenarioTitle('');
      runEstimate(DEFAULT_WORKLOAD);
    }
  }, [id]);

  const runEstimate = async (targetWorkload = workload) => {
    setLoading(true);
    setError('');
    try {
      const data = await api.estimate(targetWorkload);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveScenario = async (name) => {
    setSaving(true);
    setError('');
    setSavedUrl('');
    try {
      const saved = await api.saveScenario(name, workload);
      const url = `${window.location.origin}/scenarios/${saved.id}`;
      setSavedUrl(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const copyShareUrl = () => {
    navigator.clipboard.writeText(savedUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {scenarioTitle && (
        <div className="flex items-center justify-between rounded-lg border border-indigo-500/30 bg-indigo-950/30 px-4 py-2.5 text-sm text-indigo-200">
          <span>
            Viewing saved scenario: <strong>{scenarioTitle}</strong>
          </span>
          <Link to="/" className="text-xs font-medium text-indigo-300 underline hover:text-white">
            Reset to New Estimate
          </Link>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {savedUrl && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-500/40 bg-emerald-950/30 px-4 py-3 text-sm text-emerald-200">
          <span>
            Scenario saved! Shareable URL:{' '}
            <code className="rounded bg-slate-900 px-1.5 py-0.5 text-xs text-emerald-300">
              {savedUrl}
            </code>
          </span>
          <button
            type="button"
            onClick={copyShareUrl}
            className="inline-flex items-center gap-1.5 rounded bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-500"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy Link'}
          </button>
        </div>
      )}

      <WorkloadForm
        workload={workload}
        presets={presets}
        onChange={setWorkload}
        onEstimate={() => runEstimate(workload)}
        onSaveScenario={handleSaveScenario}
        loading={loading}
        saving={saving}
      />

      {result && (
        <>
          <RecommendationCards recommendation={result.recommendation} costs={result.costs} />
          <CostComparison costs={result.costs} />
          <ElasticityChart elasticity={result.elasticity} />
        </>
      )}
    </div>
  );
}
