/** Node.js HOST SIDE adapter, not executable in a Cloudflare Dynamic Worker. */
import { execFile } from "node:child_process";
import { promisify } from "node:util";
const run = promisify(execFile);
const allowed = new Set(["prod", "staging"]);
export async function listPods(namespace: string) {
  if (!allowed.has(namespace)) throw new Error("namespace denied");
  const { stdout } = await run("/usr/local/bin/kubectl",
    ["get", "pods", "-n", namespace, "-o", "json"],
    { timeout: 10_000, maxBuffer: 2_000_000, env: {
      PATH: "/usr/local/bin:/usr/bin",
      KUBECONFIG: "/etc/agent/readonly-kubeconfig"
    }});
  const parsed = JSON.parse(stdout) as { items?: Array<any> };
  if (!Array.isArray(parsed.items)) throw new Error("invalid kubectl response");
  return parsed.items.map(item => ({
    name: String(item.metadata?.name ?? ""),
    ready: Boolean(item.status?.containerStatuses?.length)
      && item.status.containerStatuses.every((c: any) => Boolean(c.ready)),
    restartCount: (item.status?.containerStatuses ?? [])
      .reduce((sum: number, c: any) => sum + Number(c.restartCount ?? 0), 0)
  }));
}
// Production additionally requires request identity, Kubernetes RBAC,
// operation schemas, network restrictions, call quotas and auditable tracing.
