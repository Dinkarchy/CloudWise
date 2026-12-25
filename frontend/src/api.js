const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  health: () => request('/health'),
  getPresets: () => request('/api/presets'),
  estimate: (workload) =>
    request('/api/estimate', {
      method: 'POST',
      body: JSON.stringify(workload),
    }),
  saveScenario: (name, workload) =>
    request('/api/scenarios', {
      method: 'POST',
      body: JSON.stringify({ name, workload }),
    }),
  getScenarios: () => request('/api/scenarios'),
  getScenarioById: (id) => request(`/api/scenarios/${id}`),
};
