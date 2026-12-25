import express from 'express';
import cors from 'cors';
import { execSync } from 'node:child_process';
import { SYSTEM_PARAMETERS, TRAFFIC_PRESETS } from './config/parameters.js';
import { supabase, isSupabaseConfigured } from './config/supabase.js';
import { recommendModels } from './engine/recommender.js';
import { calculateCosts, selectIaasTier } from './engine/costCalculator.js';
import { simulateElasticity } from './engine/elasticitySimulator.js';

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
  })
);
app.use(express.json());

function validateWorkload(body) {
  if (!body || typeof body !== 'object') {
    return 'Request body must be a JSON object.';
  }
  const { hourlyTraffic } = body;
  if (!Array.isArray(hourlyTraffic) || hourlyTraffic.length !== 24) {
    return 'hourlyTraffic must be an array of 24 hourly numbers.';
  }
  if (hourlyTraffic.some((v) => typeof v !== 'number' || Number.isNaN(v) || v < 0)) {
    return 'All hourlyTraffic values must be non-negative numbers.';
  }
  return null;
}

function getCommitHash() {
  if (process.env.RENDER_GIT_COMMIT) {
    return process.env.RENDER_GIT_COMMIT.slice(0, 7);
  }
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return null;
  }
}

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'cloudwise-backend',
    roll_no: '2500321540059',
    problem: 2,
    commit: getCommitHash(),
    supabaseConfigured: isSupabaseConfigured,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/presets', (req, res) => {
  res.json({
    parameters: SYSTEM_PARAMETERS,
    presets: Object.values(TRAFFIC_PRESETS),
  });
});

app.post('/api/estimate', (req, res) => {
  const error = validateWorkload(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const workload = {
    users: Math.max(0, Number(req.body.users ?? 100)),
    hourlyTraffic: req.body.hourlyTraffic.map(Number),
    storageGb: Math.max(0, Number(req.body.storageGb ?? 100)),
    dataOutGb: Math.max(0, Number(req.body.dataOutGb ?? 50)),
    osControlRequired: Boolean(req.body.osControlRequired),
    campusDataResidency: Boolean(req.body.campusDataResidency),
  };

  const recommendation = recommendModels(workload);
  const costs = calculateCosts(workload);

  const peakTraffic = Math.max(...workload.hourlyTraffic);
  const iaasTier = selectIaasTier(peakTraffic);
  const elasticity = simulateElasticity(
    workload.hourlyTraffic,
    iaasTier.capacityReqPerSec,
    iaasTier.hourlyRate
  );

  res.json({
    workload,
    recommendation,
    costs,
    elasticity,
  });
});

app.post('/api/scenarios', async (req, res) => {
  if (!isSupabaseConfigured || !supabase) {
    return res.status(503).json({
      error: 'Supabase is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY in .env.',
    });
  }

  const { name, workload } = req.body || {};
  if (!name || typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'Scenario name is required.' });
  }

  const validationError = validateWorkload(workload);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const recommendation = recommendModels(workload);
  const costs = calculateCosts(workload);
  const peakTraffic = Math.max(...workload.hourlyTraffic);
  const iaasTier = selectIaasTier(peakTraffic);
  const elasticity = simulateElasticity(
    workload.hourlyTraffic,
    iaasTier.capacityReqPerSec,
    iaasTier.hourlyRate
  );

  const { data, error } = await supabase
    .from('scenarios')
    .insert([
      {
        name: name.trim(),
        workload,
        recommendation,
        costs,
        elasticity,
      },
    ])
    .select()
    .single();

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  res.status(201).json(data);
});

app.get('/api/scenarios', async (req, res) => {
  if (!isSupabaseConfigured || !supabase) {
    return res.status(503).json({
      error: 'Supabase is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY in .env.',
    });
  }

  const { data, error } = await supabase
    .from('scenarios')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  res.json(data);
});

app.get('/api/scenarios/:id', async (req, res) => {
  if (!isSupabaseConfigured || !supabase) {
    return res.status(503).json({
      error: 'Supabase is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY in .env.',
    });
  }

  const { id } = req.params;
  const { data, error } = await supabase
    .from('scenarios')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    const status = error.code === 'PGRST116' ? 404 : 500;
    return res.status(status).json({ error: error.message });
  }

  res.json(data);
});

export default app;
