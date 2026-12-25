import test from 'node:test';
import assert from 'node:assert/strict';
import { recommendModels } from '../src/engine/recommender.js';
import { simulateElasticity } from '../src/engine/elasticitySimulator.js';
import { calculateCosts } from '../src/engine/costCalculator.js';

test('Recommender: OS-level control forces IaaS', () => {
  const res = recommendModels({
    users: 100,
    hourlyTraffic: Array(24).fill(50),
    storageGb: 100,
    dataOutGb: 20,
    osControlRequired: true,
    campusDataResidency: false,
  });
  assert.equal(res.serviceModel, 'IaaS');
  assert.equal(res.deploymentModel, 'Public');
});

test('Recommender: Low traffic without OS control recommends SaaS', () => {
  const res = recommendModels({
    users: 50,
    hourlyTraffic: Array(24).fill(30),
    storageGb: 100,
    dataOutGb: 10,
    osControlRequired: false,
    campusDataResidency: false,
  });
  assert.equal(res.serviceModel, 'SaaS');
});

test('Recommender: Campus data residency with steady traffic recommends Private', () => {
  const res = recommendModels({
    users: 150,
    hourlyTraffic: Array(24).fill(100),
    storageGb: 200,
    dataOutGb: 50,
    osControlRequired: false,
    campusDataResidency: true,
  });
  assert.equal(res.serviceModel, 'PaaS');
  assert.equal(res.deploymentModel, 'Private');
});

test('Recommender: Campus data residency with high spike recommends Hybrid', () => {
  const traffic = Array(24).fill(40);
  traffic[10] = 350;
  const res = recommendModels({
    users: 300,
    hourlyTraffic: traffic,
    storageGb: 200,
    dataOutGb: 50,
    osControlRequired: false,
    campusDataResidency: true,
  });
  assert.equal(res.deploymentModel, 'Hybrid');
});

test('Elasticity Simulator: Never provisions below 1 instance even at 0 traffic', () => {
  const sim = simulateElasticity(Array(24).fill(0), 100, 4);
  assert.equal(sim.elasticInstanceHoursPerDay, 24);
  assert.equal(sim.slaBreachCount, 0);
  assert.equal(sim.wastePercentage, 0);
});

test('Elasticity Simulator: Enforces 1-hour scale-up delay and detects SLA breach', () => {
  // Capacity = 100 req/s, target = 70 req/s per instance
  // Hour 0: 50 req/s -> ceil(50/70) = 1 instance
  // Hour 1: 250 req/s -> ceil(250/70) = 4 instances, but delayed by 1h -> stays 1 instance -> SLA breach (250 > 100)
  // Hour 2: 250 req/s -> scale-up from hour 1 completes -> 4 instances -> no breach (250 <= 400)
  const traffic = Array(24).fill(50);
  traffic[1] = 250;
  traffic[2] = 250;

  const sim = simulateElasticity(traffic, 100, 4);
  assert.equal(sim.hourlyBreakdown[0].provisionedInstances, 1);
  assert.equal(sim.hourlyBreakdown[1].requiredInstances, 4);
  assert.equal(sim.hourlyBreakdown[1].provisionedInstances, 1);
  assert.equal(sim.hourlyBreakdown[1].slaBreach, true);
  assert.equal(sim.hourlyBreakdown[2].provisionedInstances, 4);
  assert.equal(sim.hourlyBreakdown[2].slaBreach, false);
  assert.equal(sim.slaBreachCount, 1);
  assert.deepEqual(sim.slaBreachHours, [1]);
  assert.ok(sim.moneySaved > 0);
  assert.ok(sim.wastePercentage > 0);
});

test('Cost Calculator: Computes all 5 options with accurate breakdowns', () => {
  const workload = {
    users: 100,
    hourlyTraffic: Array(24).fill(50),
    storageGb: 100,
    dataOutGb: 50,
  };
  const costs = calculateCosts(workload);
  assert.equal(costs.options.length, 5);

  const onDemand = costs.options.find((o) => o.id === 'on-demand-iaas');
  const reserved = costs.options.find((o) => o.id === 'reserved-iaas');
  const paas = costs.options.find((o) => o.id === 'paas');
  const saas = costs.options.find((o) => o.id === 'saas');
  const onPrem = costs.options.find((o) => o.id === 'on-premise');

  // Storage: 100 * 2 = 200, Transfer: 50 * 5 = 250
  assert.equal(onDemand.storageCost, 200);
  assert.equal(onDemand.transferCost, 250);
  // 1 instance * 720h * ₹4 = 2880
  assert.equal(onDemand.computeCost, 2880);
  assert.equal(onDemand.totalCost, 3330);

  // Reserved: 1 * 720 * 4 * 0.6 = 1728
  assert.equal(reserved.computeCost, 1728);
  assert.equal(reserved.totalCost, 2178);

  // PaaS: 1 * 720 * 6 = 4320
  assert.equal(paas.computeCost, 4320);

  // SaaS: 100 * 150 = 15000
  assert.equal(saas.computeCost, 15000);
  assert.equal(saas.totalCost, 15000);

  // On-premise: 240000 / 36 + 3000 = 9666.67
  assert.equal(onPrem.totalCost, 9666.67);
});
