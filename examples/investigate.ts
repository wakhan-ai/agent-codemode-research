import type { IncidentCapabilities, TimeWindow } from "./capabilities";

/** Mechanical aggregation inside an authorised runtime; final diagnosis is separate. */
export async function investigate(api: IncidentCapabilities, window: TimeWindow) {
  const [deployments, pods, latency, errors] = await Promise.all([
    api.deployments.list("example/customer-api", 10),
    api.kubernetes.listPods("prod"),
    api.metrics.queryRange("api_p95_latency", window),
    api.logs.summarize("customer-api", window)
  ]);
  const unhealthyPods = pods.filter(p => !p.ready || p.restartCount > 2);
  const peakSampledP95 = latency.length ? Math.max(...latency.map(m => m.value)) : null;
  return {
    window,
    deployments: deployments.slice(0, 5),
    unhealthyPods,
    peakSampledP95,
    topErrorSignatures: [...errors].sort((a, b) => b.count - a.count).slice(0, 5),
    evidenceCounts: { deployments: deployments.length, pods: pods.length, metricSamples: latency.length, logSignatures: errors.length },
    warnings: ["Temporal coincidence does not establish a deployment as root cause."]
  };
}
