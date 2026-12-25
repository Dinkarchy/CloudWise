import { SYSTEM_PARAMETERS } from '../config/parameters.js';

/**
 * Simulates 24-hour elastic scaling with a 1-hour scale-up delay.
 *
 * @param {number[]} hourlyTraffic - 24 hourly request/sec values
 * @param {number} instanceCapacity - req/s capacity of a single instance
 * @param {number} hourlyRate - ₹/hour per instance
 * @returns {object} Simulation results including hourly breakdown, SLA breaches, waste %, and savings
 */
export function simulateElasticity(
  hourlyTraffic,
  instanceCapacity = SYSTEM_PARAMETERS.IAAS_TIERS.medium.capacityReqPerSec,
  hourlyRate = SYSTEM_PARAMETERS.IAAS_TIERS.medium.hourlyRate
) {
  const {
    TARGET_UTILIZATION,
    MIN_INSTANCES,
    BILLING_PERIOD_DAYS,
    HOURS_PER_DAY,
  } = SYSTEM_PARAMETERS;

  const traffic = Array.from({ length: HOURS_PER_DAY }, (_, i) =>
    Math.max(0, Number(hourlyTraffic[i] ?? 0))
  );

  const effectiveCapacityPerInstance = instanceCapacity * TARGET_UTILIZATION;

  const requiredInstances = traffic.map((req) =>
    Math.max(MIN_INSTANCES, Math.ceil(req / effectiveCapacityPerInstance))
  );

  const provisionedInstances = [];
  for (let h = 0; h < HOURS_PER_DAY; h++) {
    if (h === 0) {
      provisionedInstances.push(requiredInstances[0]);
    } else if (requiredInstances[h] > provisionedInstances[h - 1]) {
      // 1-hour scale-up delay: capacity requested at h-1 becomes active at h
      provisionedInstances.push(
        Math.max(provisionedInstances[h - 1], requiredInstances[h - 1])
      );
    } else {
      // Immediate scale-down (bounded by MIN_INSTANCES)
      provisionedInstances.push(requiredInstances[h]);
    }
  }

  const hourlyBreakdown = traffic.map((req, hour) => {
    const required = requiredInstances[hour];
    const provisioned = provisionedInstances[hour];
    const provisionedCapacity = provisioned * instanceCapacity;
    const slaBreach = req > provisionedCapacity;

    return {
      hour,
      label: `${String(hour).padStart(2, '0')}:00`,
      traffic: req,
      requiredInstances: required,
      provisionedInstances: provisioned,
      provisionedCapacity,
      slaBreach,
    };
  });

  const slaBreaches = hourlyBreakdown.filter((h) => h.slaBreach);
  const peakRequiredInstances = Math.max(...requiredInstances);
  const fixedPeakInstanceHoursPerDay = peakRequiredInstances * HOURS_PER_DAY;
  const elasticInstanceHoursPerDay = provisionedInstances.reduce((sum, n) => sum + n, 0);

  const monthlyFixedPeakCost = Number(
    (fixedPeakInstanceHoursPerDay * BILLING_PERIOD_DAYS * hourlyRate).toFixed(2)
  );
  const monthlyElasticCost = Number(
    (elasticInstanceHoursPerDay * BILLING_PERIOD_DAYS * hourlyRate).toFixed(2)
  );
  const moneySaved = Number((monthlyFixedPeakCost - monthlyElasticCost).toFixed(2));
  const wastePercentage =
    fixedPeakInstanceHoursPerDay > 0
      ? Number(
          (
            ((fixedPeakInstanceHoursPerDay - elasticInstanceHoursPerDay) /
              fixedPeakInstanceHoursPerDay) *
            100
          ).toFixed(2)
        )
      : 0;

  return {
    instanceCapacity,
    hourlyRate,
    targetUtilization: TARGET_UTILIZATION,
    minInstances: MIN_INSTANCES,
    scaleUpDelayHours: SYSTEM_PARAMETERS.SCALE_UP_DELAY_HOURS,
    hourlyBreakdown,
    slaBreachCount: slaBreaches.length,
    slaBreachHours: slaBreaches.map((b) => b.hour),
    peakRequiredInstances,
    fixedPeakInstanceHoursPerDay,
    elasticInstanceHoursPerDay,
    monthlyFixedPeakCost,
    monthlyElasticCost,
    moneySaved,
    wastePercentage,
  };
}
