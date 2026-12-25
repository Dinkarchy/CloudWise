/**
 * Recommends a Cloud Service Model (IaaS, PaaS, SaaS) and
 * Deployment Model (Public, Private, Hybrid, Community) with explanations.
 */
export function recommendModels(workload) {
  const {
    users = 0,
    hourlyTraffic = [],
    storageGb = 0,
    dataOutGb = 0,
    osControlRequired = false,
    campusDataResidency = false,
  } = workload;

  const peakTraffic = hourlyTraffic.length ? Math.max(...hourlyTraffic) : 0;
  const avgTraffic = hourlyTraffic.length
    ? hourlyTraffic.reduce((sum, v) => sum + v, 0) / hourlyTraffic.length
    : 0;
  const burstRatio = avgTraffic > 0 ? peakTraffic / avgTraffic : 1;

  // 1. Service Model Recommendation
  let serviceModel = 'PaaS';
  const serviceReasons = [];

  if (osControlRequired) {
    serviceModel = 'IaaS';
    serviceReasons.push(
      'OS-level control is required, which necessitates full virtual machine access (kernel, custom packages, or system-level daemons) only available in IaaS.'
    );
    serviceReasons.push(
      'PaaS and SaaS abstract away the underlying operating system and cannot satisfy custom OS configuration requirements.'
    );
  } else if (peakTraffic <= 50 && storageGb <= 500 && users > 0) {
    serviceModel = 'SaaS';
    serviceReasons.push(
      `Peak traffic (${peakTraffic} req/s) and storage (${storageGb} GB) are well within standard turnkey application limits without needing custom infrastructure.`
    );
    serviceReasons.push(
      `With ${users} users and no OS-level control requirement, SaaS eliminates server management and maintenance overhead.`
    );
  } else {
    serviceModel = 'PaaS';
    serviceReasons.push(
      'OS-level control is not required, allowing you to offload server patching and runtime management to a managed platform.'
    );
    serviceReasons.push(
      `Peak traffic of ${peakTraffic} req/s benefits from PaaS automated elastic scaling without the operational overhead of managing IaaS VMs.`
    );
  }

  // 2. Deployment Model Recommendation
  let deploymentModel = 'Public';
  const deploymentReasons = [];

  if (campusDataResidency) {
    if (peakTraffic > 200 || burstRatio > 2.5) {
      deploymentModel = 'Hybrid';
      deploymentReasons.push(
        'Campus data residency is required, so sensitive data and core workloads must remain on private campus infrastructure.'
      );
      deploymentReasons.push(
        `However, your workload has a high peak (${peakTraffic} req/s, burst ratio ${burstRatio.toFixed(1)}x), making Hybrid Cloud ideal to burst excess traffic to the public cloud.`
      );
    } else {
      deploymentModel = 'Private';
      deploymentReasons.push(
        'Campus data residency is required, mandating that all data and compute stay within dedicated campus-controlled infrastructure.'
      );
      deploymentReasons.push(
        `Your traffic profile (peak ${peakTraffic} req/s, burst ratio ${burstRatio.toFixed(1)}x) is predictable enough to be served on a Private Cloud without public bursting.`
      );
    }
  } else if (users >= 200 && users <= 1000 && storageGb >= 500 && peakTraffic <= 150) {
    deploymentModel = 'Community';
    deploymentReasons.push(
      `With ${users} users, ${storageGb} GB storage, and no strict single-campus residency lock-in, a Community Cloud shared across partner academic institutions optimizes cost and compliance.`
    );
    deploymentReasons.push(
      'Community Cloud provides shared governance and academic-grade security at lower cost than a dedicated Private Cloud.'
    );
  } else {
    deploymentModel = 'Public';
    deploymentReasons.push(
      'No campus data residency constraint was specified, allowing full use of Public Cloud elasticity and pay-as-you-go pricing.'
    );
    deploymentReasons.push(
      `Public Cloud handles variable traffic (avg ${avgTraffic.toFixed(1)} req/s, peak ${peakTraffic} req/s) with minimal upfront capital.`
    );
  }

  return {
    serviceModel,
    serviceReasons,
    deploymentModel,
    deploymentReasons,
    metrics: {
      peakTraffic,
      avgTraffic: Number(avgTraffic.toFixed(2)),
      burstRatio: Number(burstRatio.toFixed(2)),
      storageGb,
      dataOutGb,
      users,
    },
  };
}
