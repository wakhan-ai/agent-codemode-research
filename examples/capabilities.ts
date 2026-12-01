/** Proposed host-authorised connector contract; not a vendor SDK implementation. */
export type TimeWindow = { start: string; end: string };
export type Deployment = { sha: string; deployedAt: string; status: "success" | "failed" };
export type Pod = { name: string; ready: boolean; restartCount: number };
export type MetricPoint = { timestamp: string; value: number };
export type LogFinding = { signature: string; count: number; firstSeen: string; lastSeen: string };
export interface IncidentCapabilities {
  deployments: { list(repo: string, limit: number): Promise<Deployment[]> };
  kubernetes: { listPods(namespace: string): Promise<Pod[]> };
  metrics: { queryRange(queryId: string, window: TimeWindow): Promise<MetricPoint[]> };
  logs: { summarize(service: string, window: TimeWindow): Promise<LogFinding[]> };
}
