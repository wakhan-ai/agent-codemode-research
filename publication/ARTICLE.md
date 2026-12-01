# Code Mode for MCP: Rethinking Tool Execution, CLI Automation and Agent Efficiency

*An architectural research proposal for programmatic tool orchestration, constrained CLI gateways, reusable execution programs and evidence-backed production AI agents.*

> **Research status (1 December 2026):** This is an architectural proposal with implementation-oriented examples and an experimental design. It reports **no original executed benchmark results**. Cloudflare's figures are attributed as vendor measurements.

## Abstract

MCP standardises how AI clients discover and invoke tools, but efficient access is not the same as efficient execution. In production, an agent investigating an API latency incident may inspect deployments, Kubernetes objects, metrics, application logs and edge telemetry. Many intermediate steps—pagination, filtering, timestamp alignment and aggregation—are deterministic programming tasks rather than semantic judgments. Code Mode lets a model discover permitted operations and express them as a program while a controlled runtime invokes authorised capabilities and reduces intermediate data before returning evidence to the model.

This paper proposes a six-pillar architecture connecting MCP, isolated Code Mode execution, typed API and CLI gateways, provenance-preserving evidence reduction, execution policy and observability. It proposes **Adaptive MCP Execution with Verified Workflows** as a comparative research candidate. A future empirical paper will compare direct MCP, deferred tool discovery, fresh Code Mode and verified workflow reuse on identical controlled incident simulations, measuring correctness, token consumption, latency, call counts and failure behaviour.

## 1. MCP solves interoperability; efficiency is a systems question

The Model Context Protocol defines a standard tool discovery and invocation surface. That does **not** require clients to insert every advertised schema into every prompt, nor does it prevent concurrent or cached tool calls. A competent baseline uses selective tool discovery, parallel independent calls and context management. Comparing Code Mode only against an eager catalogue of thousands of schemas would confuse a genuine architectural effect with an intentionally weak baseline.

Cloudflare reported more than 2,500 API endpoints accessible through a compact Code Mode interface and approximately 1,000 initial tool-schema tokens versus around 1.17 million for an all-at-once API schema comparison [1]. These are **vendor-reported initial-schema figures**, not independently reproduced end-to-end cost reductions. Our question is when generated programs reduce model round-trips and intermediate context without sacrificing correctness.

Both modes can make concurrent independent calls. The hypothesised advantage is moving *mechanical intermediate processing* out of repeated model inference.

## 2. What Code Mode changes

Cloudflare documents Code Mode variants involving `search()` and `execute()`, a single-code-tool pattern, isolated runtime execution and connectors [1–3]. The model discovers relevant interfaces, writes JavaScript/TypeScript and delegates loops, branching, concurrency, joins and reductions to a runtime. MCP remains the interoperability protocol; Code Mode changes how operations are orchestrated. Anthropic's Programmatic Tool Calling and Goose's Code Mode extension provide related, but not identical, approaches [5–6].

Cloudflare Dynamic Workers are **not a general-purpose operating-system shell**. A `kubectl`, `gh` or `aws` operation must be implemented as a separate authorised host-side gateway with strict operation schemas, own authentication, scope checks, quotas and structured outputs. Model-generated code must not obtain production credentials or arbitrary shell access.

### Figure 1 — Orchestration comparison

![Figure 1 — Orchestration comparison](../figures/figure-01-orchestration.png)

*Figure 1. Conventional model-directed MCP tool orchestration compared with programmatic execution through Code Mode. The proposed efficiency gain comes from reducing repeated model involvement and unnecessary intermediate context.*

**Mermaid source for Figure 1**

```mermaid
flowchart LR
A["LLM: interpret task"] --> B{"Execution strategy"}
B --> C["Direct or deferred MCP"]
B --> D["Code Mode: generated program"]
C --> E["Host-authorised gateway"]
D --> F["Isolated runtime: loops and aggregation"]
F --> E
E --> G["Kubernetes / GitHub / Metrics / Logs"]
G --> H["Validated evidence"]
H --> A
```

## 3. Six connecting pillars

**Pillar 1 — Intent planning.** Convert the request into an explicit task: service, environment, namespace, repository, time window, evidence and prohibited actions. Untrusted retrieved content must not redefine authority.

**Pillar 2 — Focused discovery.** Return relevant operations and their schemas instead of eagerly injecting a giant catalogue. Count discovery requests and tokens as part of total cost.

**Pillar 3 — Isolated program execution.** Execute approved programs with bounded runtime, memory, concurrency and output. Record compilation/logic errors separately from backend failures and model errors.

**Pillar 4 — Capability gateway.** Host-side MCP/typed RPC connectors enforce user/task/resource-level authorization and schema validation. Restricted CLI adapters must expose specific functions, not arbitrary shell commands.

**Pillar 5 — Evidence and verification.** Aggregate records while preserving timestamps, source identifiers, conflicting findings and missing-data warnings. Check structured outputs and deterministic invariants independently of the LLM narrative.

**Pillar 6 — Observability and reuse.** Trace program hashes, tool calls, retries, timings, data volume and validation. Promote repeatable programs to versioned workflows only after testing and compatibility checks.

### Figure 2 — Production reference architecture

![Figure 2 — Production reference architecture](../figures/figure-02-architecture.png)

*Figure 2. Proposed production architecture connecting the AI agent, isolated Code Mode execution, host-side MCP capability gateway, Kubernetes, GitHub, monitoring services, controlled CLI tools and evidence verification.*

**Mermaid source for Figure 2**

```mermaid
flowchart TB
U["Engineer / User"] --> A["Planning LLM"]
A --> D["MCP discovery and execution selection"]
D --> E["Isolated Code Mode program"]
E --> G["Host-side capability gateway"]
G --> P["Task authority, RBAC, resource scope, validation"]
P --> K["Kubernetes API / approved kubectl adapter"]
P --> H["GitHub API / approved gh adapter"]
P --> O["Prometheus, Loki, Cloudflare"]
K --> R["Evidence reducer + provenance"]
H --> R
O --> R
R --> V["Output schema + invariant checks"]
V --> A
E -.-> T["OpenTelemetry"]
G -.-> T
```

The program is not allowed to grant itself new permissions. Credentialed tool calls cross the host-controlled authorization boundary.

## 4. Production case: Customer API latency after deployment

**Task:** "Investigate elevated p95 latency and HTTP 5xx errors for `customer-api` during the past 30 minutes. Inspect deployments, Kubernetes health, logs, Prometheus metrics and edge traffic. Report confirming and conflicting evidence and recommend a diagnostic next step. Do not change production."

A credible investigation compares conditions before and after the suspected onset; a recent deployment is not proof of causation. Possible alternatives include upstream dependencies, traffic surges, failed pods, edge rules and missing telemetry. An unavailable metric must not be treated as proof of health.

| System | Integration | Evidence | Permission scope |
|---|---|---|---|
| Kubernetes | API / `kubectl` gateway | Readiness, restarts, rollout, events | Namespace read-only |
| GitHub | REST API / `gh` gateway | Commit SHA, workflows, deployment timing | Repository read |
| Prometheus | HTTP API | p95 latency, error ratio, traffic | Approved PromQL templates |
| Loki | HTTP API | Error signatures and onset | Service-scoped reads |
| Cloudflare | API / MCP connector | Edge traffic, origin errors | Read-only zone scope |
| OpenTelemetry | Instrumentation | Cross-layer traces and costs | Redacted export |

For reproducibility the later benchmark will use an instrumented replica of these interfaces with synthetic incidents and known root causes. Test cases include genuine deployment regressions, pre-existing dependency failures, edge anomalies, traffic spikes, misleading recent commits and monitoring outages.

## 5. Connected TypeScript reference implementation

The same host-authorised interface must support both direct-MCP and Code Mode runners. See [`examples/capabilities.ts`](../examples/capabilities.ts), [`examples/investigate.ts`](../examples/investigate.ts), and [`examples/cli-gateway.ts`](../examples/cli-gateway.ts).

### 5.1 Typed capability contract

```typescript
type TimeWindow = { start: string; end: string };
interface IncidentCapabilities {
  deployments: {
    list(repo: string, limit: number): Promise<Deployment[]>
  };
  kubernetes: {
    listPods(namespace: string): Promise<Pod[]>
  };
  metrics: {
    queryRange(queryId: string, window: TimeWindow): Promise<MetricPoint[]>
  };
  logs: {
    summarize(service: string, window: TimeWindow): Promise<LogFinding[]>
  };
}
```

Here `queryId` is a host-approved query identifier, not arbitrary model-generated PromQL. This facilitates resource-level authorization and reproducibility.

### 5.2 Programmatic incident workflow

```typescript
const [deployments, pods, latency, errors] = await Promise.all([
  api.deployments.list("example/customer-api", 10),
  api.kubernetes.listPods("prod"),
  api.metrics.queryRange("api_p95_latency", window),
  api.logs.summarize("customer-api", window)
]);

const unhealthyPods = pods.filter(
  p => !p.ready || p.restartCount > 2
);

const peakSampledP95 = latency.length
  ? Math.max(...latency.map(m => m.value))
  : null;

return {
  deployments: deployments.slice(0, 5),
  unhealthyPods,
  peakSampledP95,
  topErrors: [...errors]
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
};
```

The runtime can retain intermediate records and return a compact evidence packet rather than forwarding everything into LLM context. But summarization is not lossless: the maximum of recorded p95 samples is **not** the aggregate p95 over all requests. Include source IDs, timestamps, units, sample counts and anomalous records in operational evidence.

### 5.3 CLI integration

The host-side gateway exposes `listPods(namespace)`, **not** `executeShell(command)`. It uses `execFile` with a fixed executable path and argument vector, a bounded timeout, a narrowly scoped identity and a read-only kubeconfig. See [host-side CLI adapter](../examples/cli-gateway.ts).

Namespace checks in application code are defence in depth; Kubernetes RBAC must independently enforce the namespace and operation scope. Authentication, argument validation and quotas must be performed **outside** generated code. Cloudflare's isolated runtime accesses this gateway via authorised bindings rather than invoking a local shell.

## 6. Adaptive MCP Execution with Verified Workflows

We propose three strategies: **direct MCP** for low-complexity lookups; **fresh Code Mode** for mechanical multi-step or data-intensive work; and **verified workflow reuse** for recurring tasks with stable interfaces and validated execution programs. This is a research proposal; the selector's thresholds are uncalibrated.

### Figure 3 — Adaptive execution

![Figure 3 — Adaptive execution](../figures/figure-03-adaptive-policy.png)

*Figure 3. Proposed adaptive execution policy selecting direct MCP, generated Code Mode or reusable verified workflows according to task characteristics and execution constraints.*

**Mermaid source for Figure 3**

```mermaid
flowchart TD
A["Task intent"] --> B["Extract complexity features"]
B --> P["Validate task authority"]
P --> C{"Compatible verified workflow?"}
C -->|Yes| W["Versioned reusable program"]
C -->|No| D{"Complex / data intensive?"}
D -->|No| M["Direct MCP"]
D -->|Yes| E["Generate Code Mode program"]
W --> X["Host-authorised gateway"]
M --> X
E --> X
X --> V["Verify outputs and provenance"]
V --> R["Return evidence + execution trace"]
```

The [illustrative selector](../examples/adaptive-selector.ts) considers expected calls, dependency depth, data volume and compatibility of a verified template. Reusable programs require hashes, contract tests, input schemas, scoped capabilities, API-version checks, expiration policy and revalidation on change. Reuse cannot bypass policy.

## 7. Falsifiable comparative efficiency experiment

The next paper will compare:

**A.** Direct MCP with selective discovery and parallel calls.

**B.** Deferred-schema MCP.

**C.** Fresh Code Mode.

**D.** Adaptive execution with reusable verified workflows.

All modes should receive the same task prompts, underlying synthetic incident records, equivalent permissions and independently defined expected outcomes.

| Workload | Research question | Important confound |
|---|---|---|
| Single call | Does Code Mode add needless overhead? | Sandbox startup and generation |
| Parallel reads | Can it beat capable direct MCP? | Parallelism exists in both |
| Dependent chain | Does it save inference rounds? | Equal underlying task |
| Pagination/aggregation | Does it reduce context without omission? | Lost rare events |
| 100–2,500 operations | Does discovery remain accurate? | Search quality |
| Partial failures | Can it recover correctly? | Retry side effects |
| Repeated incidents | Does verified reuse outperform fresh code? | Workflow staleness |

**Primary outcome:** all-in cost per *independently verified correct completed task*, with a prespecified correctness floor and unchanged authorization rules. Secondary measurements: schema and total tokens, model inference cycles, tool calls, intermediate bytes, p50/p95 end-to-end latency, task completeness, hallucinated conclusions, program failures, retries and human intervention.

Each recorded run needs task ID, prompt/model/tool versions, generated program hash, discovery trace, execution timestamps, tool-call counts, costs, source IDs, final result and independent grading. Report paired uncertainty by task family; hold a confirmatory set untouched until the protocol is frozen.

A compact answer is not necessarily correct. Include cases with unusual error signatures and conflicting timestamps to test whether aggressive evidence filtering hides decisive facts. No savings claim is warranted if correctness falls.

## 8. Where Code Mode can lose

Code Mode can impose needless code generation and sandbox overhead on simple tasks. A program can execute successfully with incorrect filtering, pagination or timing. Tool-discovery errors can select semantically wrong APIs. Backend rate limits still apply. Security boundaries can fail if the gateway grants broad read/write capabilities or permits unreviewed side effects. Reusable programs can become stale.

A good direct-MCP client already supports selective schemas, batching, parallelism and compact outputs. Those are strong baselines, not shortcomings to ignore.

## 9. Contributions and limitations

This article proposes (1) a six-pillar architecture for MCP + Code Mode + controlled CLI gateways, (2) adaptive selection among direct, generated and verified reusable workflows, and (3) an end-to-end evaluation protocol focused on correctness-adjusted cost rather than schema tokens alone.

The architecture and code are **illustrative**, not a production-approved deployment. No original benchmark has run. No universal efficiency gains or priority over existing agent execution systems are asserted. A second study will implement and evaluate these ideas under controlled conditions.

## 10. Conclusion

MCP makes agent-to-tool integration interoperable. Code Mode asks whether deterministic intermediate orchestration should execute as conventional software rather than requiring repeated model decisions. Our proposed design combines isolated programs with host-side scoped capabilities, restricted CLI gateways, evidence provenance, output validation and observability. An adaptive layer could select simpler direct calls or verified reusable programs where appropriate.

The empirical question is still open: **can this architecture lower complete-task cost and latency while maintaining correctness under realistic production-like constraints?** The next article will evaluate that question with instrumented workloads and reproducible traces, including cases where direct MCP wins.

The goal is not fewer tokens in isolation; it is **a more dependable cost per correctly completed real task**.

## References

1. Cloudflare (2026), [Code Mode: Give Agents an Entire API in 1,000 Tokens](https://blog.cloudflare.com/code-mode-mcp/).
2. Cloudflare Developers, [Build a Code Mode MCP Server](https://developers.cloudflare.com/agents/model-context-protocol/guides/build-codemode-mcp-server/).
3. Cloudflare Developers, [How Code Mode Works](https://developers.cloudflare.com/agents/tools/codemode/how-it-works/).
4. [Model Context Protocol: Tools Specification](https://modelcontextprotocol.io/specification/2026-07-28/server/tools).
5. Anthropic, [Advanced Tool Use](https://www.anthropic.com/research/advanced-tool-use).
6. Goose, [Code Mode MCP Extension](https://goose-docs.ai/docs/mcp/code-mode-mcp/).
7. Kubernetes, [kubectl Reference](https://kubernetes.io/docs/reference/kubectl/).
8. GitHub, [GitHub CLI Manual](https://cli.github.com/manual/).
9. Prometheus, [HTTP API](https://prometheus.io/docs/prometheus/latest/querying/api/).
10. Grafana Loki, [HTTP API](https://grafana.com/docs/loki/latest/reference/loki-http-api/).
11. OpenTelemetry, [Documentation](https://opentelemetry.io/docs/).

*Disclosure: Independent architectural research and proposed proof of concept. No end-to-end benchmark or production validation has been conducted.*
