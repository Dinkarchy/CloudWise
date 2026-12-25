import { SYSTEM_PARAMETERS } from '../config/parameters.js';
import { simulateElasticity } from './elasticitySimulator.js';

/**
 * Selects the best-fit IaaS tier based on peak traffic.
 */
export function selectIaasTier(peakTraffic) {
  const { small, medium, large } = SYSTEM_PARAMETERS.IAAS_TIERS;
  if (peakTraffic <= small.capacityReqPerSec * SYSTEM_PARAMETERS.TARGET_UTILIZATION) {
    return small;
  }
  if (peakTraffic <= medium.capacityReqPerSec * SYSTEM_PARAMETERS.TARGET_UTILIZATION) {
    return medium;
  }
  return large;
}

/**
 * Calculates monthly costs for all 5 infrastructure options:
 * 1. On-demand IaaS
 * 2. Reserved IaaS (40% discount, charged for all 720 hours)
 * 3. PaaS
 * 4. SaaS
 * 5. On-premise
 */
export function calculateCosts(workload) {
  const {
    users = 0,
    hourlyTraffic = [],
    storageGb = 0,
    dataOutGb = 0,
  } = workload;

  const {
    MONTHLY_BILLING_HOURS,
    RESERVED_IAAS_DISCOUNT,
    PAAS,
    SAAS,
    STORAGE_PER_GB_MONTH,
    DATA_TRANSFER_OUT_PER_GB,
    ON_PREMISE,
  } = SYSTEM_PARAMETERS;

  const storageCost = Number((storageGb * STORAGE_PER_GB_MONTH).toFixed(2));
  const transferCost = Number((dataOutGb * DATA_TRANSFER_OUT_PER_GB).toFixed(2));

  const peakTraffic = hourlyTraffic.length ? Math.max(...hourlyTraffic) : 0;
  const iaasTier = selectIaasTier(peakTraffic);

  // 1. On-demand IaaS (elastic 24h * 30 days)
  const iaasSim = simulateElasticity(
    hourlyTraffic,
    iaasTier.capacityReqPerSec,
    iaasTier.hourlyRate
  );
  const onDemandIaasCompute = iaasSim.monthlyElasticCost;

  // 2. Reserved IaaS (40% discount, charged for all 720 hours at peak instances)
  const reservedInstances = iaasSim.peakRequiredInstances;
  const reservedHourlyRate = iaasTier.hourlyRate * (1 - RESERVED_IAAS_DISCOUNT);
  const reservedIaasCompute = Number(
    (reservedInstances * MONTHLY_BILLING_HOURS * reservedHourlyRate).toFixed(2)
  );

  // 3. PaaS (elastic 24h * 30 days)
  const paasSim = simulateElasticity(
    hourlyTraffic,
    PAAS.capacityReqPerSec,
    PAAS.hourlyRate
  );
  const paasCompute = paasSim.monthlyElasticCost;

  // 4. SaaS (per-user monthly fee)
  const saasCompute = Number((users * SAAS.monthlyPerUser).toFixed(2));

  // 5. On-premise (one-time amortized over 36 months + monthly maintenance)
  const onPremiseCompute = Number(
    (
      ON_PREMISE.oneTimeCost / ON_PREMISE.amortizationMonths +
      ON_PREMISE.monthlyMaintenance
    ).toFixed(2)
  );

  const options = [
    {
      id: 'on-demand-iaas',
      name: `On-Demand IaaS (${iaasTier.name})`,
      computeCost: onDemandIaasCompute,
      storageCost,
      transferCost,
      totalCost: Number((onDemandIaasCompute + storageCost + transferCost).toFixed(2)),
    },
    {
      id: 'reserved-iaas',
      name: `Reserved IaaS (${iaasTier.name})`,
      computeCost: reservedIaasCompute,
      storageCost,
      transferCost,
      totalCost: Number((reservedIaasCompute + storageCost + transferCost).toFixed(2)),
    },
    {
      id: 'paas',
      name: 'PaaS (Managed)',
      computeCost: paasCompute,
      storageCost,
      transferCost,
      totalCost: Number((paasCompute + storageCost + transferCost).toFixed(2)),
    },
    {
      id: 'saas',
      name: 'SaaS (Per-User)',
      computeCost: saasCompute,
      storageCost: 0,
      transferCost: 0,
      totalCost: saasCompute,
    },
    {
      id: 'on-premise',
      name: 'On-Premise (Amortized)',
      computeCost: onPremiseCompute,
      storageCost: 0,
      transferCost: 0,
      totalCost: onPremiseCompute,
    },
  ];

  const cheapestOption = options.reduce((min, opt) =>
    opt.totalCost < min.totalCost ? opt : min
  );

  return {
    selectedIaasTier: iaasTier.name,
    options,
    cheapestOptionId: cheapestOption.id,
    cheapestOptionName: cheapestOption.name,
    cheapestTotalCost: cheapestOption.totalCost,
  };
}
