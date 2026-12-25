export const SYSTEM_PARAMETERS = {
  TARGET_UTILIZATION: 0.70,
  MIN_INSTANCES: 1,
  SCALE_UP_DELAY_HOURS: 1,
  MONTHLY_BILLING_HOURS: 720,
  BILLING_PERIOD_DAYS: 30,
  HOURS_PER_DAY: 24,

  IAAS_TIERS: {
    small: {
      name: 'IaaS Small',
      hourlyRate: 4,
      capacityReqPerSec: 100,
    },
    medium: {
      name: 'IaaS Medium',
      hourlyRate: 8,
      capacityReqPerSec: 200,
    },
    large: {
      name: 'IaaS Large',
      hourlyRate: 16,
      capacityReqPerSec: 400,
    },
  },

  RESERVED_IAAS_DISCOUNT: 0.40,

  PAAS: {
    name: 'PaaS',
    hourlyRate: 6,
    capacityReqPerSec: 150,
  },

  SAAS: {
    name: 'SaaS',
    monthlyPerUser: 150,
  },

  STORAGE_PER_GB_MONTH: 2,
  DATA_TRANSFER_OUT_PER_GB: 5,

  ON_PREMISE: {
    oneTimeCost: 240000,
    amortizationMonths: 36,
    monthlyMaintenance: 3000,
  },
};

export const TRAFFIC_PRESETS = {
  steady: {
    id: 'steady',
    name: 'Steady Campus Portal',
    description: 'Consistent moderate traffic throughout the day',
    hourlyTraffic: [
      40, 35, 30, 30, 35, 45, 60, 80, 95, 100, 105, 110,
      105, 100, 105, 110, 100, 90, 80, 70, 60, 55, 50, 45,
    ],
  },
  businessHours: {
    id: 'businessHours',
    name: 'Business / Lecture Hours',
    description: 'Low overnight traffic, high activity 9 AM – 6 PM',
    hourlyTraffic: [
      15, 10, 10, 10, 15, 25, 45, 85, 140, 180, 210, 220,
      190, 215, 230, 220, 195, 160, 110, 75, 50, 35, 25, 20,
    ],
  },
  examSpike: {
    id: 'examSpike',
    name: 'Exam / Result Day Spike',
    description: 'Sudden massive traffic surge during peak hours',
    hourlyTraffic: [
      20, 15, 15, 15, 20, 30, 50, 90, 160, 380, 450, 420,
      300, 250, 390, 460, 350, 210, 120, 80, 50, 35, 25, 20,
    ],
  },
  nightBatch: {
    id: 'nightBatch',
    name: 'Nightly Batch & Research',
    description: 'Low daytime usage with heavy overnight compute jobs',
    hourlyTraffic: [
      240, 260, 280, 270, 220, 150, 70, 40, 35, 40, 45, 50,
      45, 40, 45, 50, 55, 65, 90, 130, 170, 210, 230, 245,
    ],
  },
};
