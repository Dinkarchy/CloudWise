import { useState } from 'react';
import { Sliders, Play, Save } from 'lucide-react';

export default function WorkloadForm({
  workload,
  presets,
  onChange,
  onEstimate,
  onSaveScenario,
  loading,
  saving,
}) {
  const [scenarioName, setScenarioName] = useState('');
  const [showSave, setShowSave] = useState(false);

  const handleField = (field, value) => {
    onChange({ ...workload, [field]: value });
  };

  const handleHourChange = (hour, value) => {
    const updated = [...workload.hourlyTraffic];
    updated[hour] = Math.max(0, Number(value) || 0);
    onChange({ ...workload, hourlyTraffic: updated });
  };

  const applyPreset = (preset) => {
    onChange({ ...workload, hourlyTraffic: [...preset.hourlyTraffic] });
  };

  const handleSaveSubmit = async (e) => {
    e.preventDefault();
    if (!scenarioName.trim()) return;
    await onSaveScenario(scenarioName.trim());
    setScenarioName('');
    setShowSave(false);
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 shadow-lg">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sliders className="h-5 w-5 text-indigo-400" />
          <h2 className="text-base font-semibold text-white">Workload Configuration</h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              title={preset.description}
              className="rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:border-indigo-500/50 hover:bg-indigo-600/20 hover:text-indigo-200"
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-400">
            Number of Users
          </label>
          <input
            type="number"
            min="0"
            value={workload.users}
            onChange={(e) => handleField('users', Math.max(0, Number(e.target.value)))}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-400">
            Storage (GB)
          </label>
          <input
            type="number"
            min="0"
            value={workload.storageGb}
            onChange={(e) => handleField('storageGb', Math.max(0, Number(e.target.value)))}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-400">
            Data Transfer Out (GB/mo)
          </label>
          <input
            type="number"
            min="0"
            value={workload.dataOutGb}
            onChange={(e) => handleField('dataOutGb', Math.max(0, Number(e.target.value)))}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-6">
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-300">
          <input
            type="checkbox"
            checked={workload.osControlRequired}
            onChange={(e) => handleField('osControlRequired', e.target.checked)}
            className="h-4 w-4 rounded border-slate-600 bg-slate-950 text-indigo-500 focus:ring-indigo-500"
          />
          OS-level control required
        </label>

        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-300">
          <input
            type="checkbox"
            checked={workload.campusDataResidency}
            onChange={(e) => handleField('campusDataResidency', e.target.checked)}
            className="h-4 w-4 rounded border-slate-600 bg-slate-950 text-indigo-500 focus:ring-indigo-500"
          />
          Campus data residency required
        </label>
      </div>

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-slate-400">
            24-Hour Traffic Profile (requests/sec)
          </span>
          <span className="text-xs text-slate-500">
            Peak: {Math.max(...workload.hourlyTraffic)} req/s
          </span>
        </div>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12">
          {workload.hourlyTraffic.map((val, hour) => (
            <div key={hour} className="flex flex-col">
              <label className="mb-0.5 text-[10px] text-slate-500">
                {String(hour).padStart(2, '0')}h
              </label>
              <input
                type="number"
                min="0"
                value={val}
                onChange={(e) => handleHourChange(hour, e.target.value)}
                className="w-full rounded border border-slate-800 bg-slate-950 px-1.5 py-1 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onEstimate}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50"
        >
          <Play className="h-4 w-4" />
          {loading ? 'Analyzing...' : 'Run Estimate'}
        </button>

        <button
          type="button"
          onClick={() => setShowSave((s) => !s)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-700"
        >
          <Save className="h-4 w-4" />
          Save Scenario
        </button>

        {showSave && (
          <form onSubmit={handleSaveSubmit} className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              placeholder="Scenario name (e.g. Exam Portal)"
              value={scenarioName}
              onChange={(e) => setScenarioName(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={saving || !scenarioName.trim()}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-emerald-500 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Confirm'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
