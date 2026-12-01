# Code Mode for MCP: Rethinking Tool Execution, CLI Automation and Agent Efficiency

**Independent architecture research | 1 December 2026**

> **Research status:** Architectural proposal and proof-of-concept design; no executed benchmarks or independently demonstrated efficiency gains.

This research studies how agents can delegate mechanical tool orchestration (pagination, filtering, correlation, aggregation, bounded concurrency) to controlled executable programs rather than using repeated model-inference cycles. It proposes an architecture combining MCP discovery, isolated Code Mode execution, typed API/CLI gateways, evidence provenance, host-side authorization, observability and workflow reuse.

## Production case study

An agent investigates elevated latency and HTTP 5xx responses following a customer API deployment, with read-only access to:

- Kubernetes through approved kubectl operations and Kubernetes API
- GitHub workflows and deployments via gh / REST API
- Prometheus metrics, Grafana Loki logs and Cloudflare edge telemetry
- OpenTelemetry tracing across agent and tool execution

The architecture does not grant arbitrary shell access. CLI tools run behind a separate least-privilege host-side capability gateway; generated scripts cannot obtain raw production credentials or escalate permissions.

## Proposed comparative study

Four architectures: (A) direct MCP with capable clients, (B) deferred MCP discovery, (C) newly generated Code Mode workflows, (D) adaptive selection and reusable verified workflows.

Primary outcome: **cost per correctly completed task**, with task correctness and safety as constraints. Secondary outcomes include total model tokens, inference cycles, p50/p95 latency, API/CLI call count, intermediate data, error rates and recovery behavior.

## Article and figures

The detailed article, publication banner, three architecture figures, Mermaid diagrams and TypeScript examples are prepared in the companion publication package. They will be published to this repository as separate versioned files, then embedded on LinkedIn and Medium. No publication URLs are invented in advance.

## References

1. [Cloudflare — Code Mode MCP](https://blog.cloudflare.com/code-mode-mcp/)
2. [Cloudflare — Build a Code Mode MCP Server](https://developers.cloudflare.com/agents/model-context-protocol/guides/build-codemode-mcp-server/)
3. [Cloudflare — How Code Mode Works](https://developers.cloudflare.com/agents/tools/codemode/how-it-works/)
4. [MCP Tools Specification](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)
5. [Anthropic — Programmatic Tool Calling](https://platform.claude.com/docs/en/agents-and-tools/tool-use/programmatic-tool-calling)
6. [Goose — Code Mode Extension](https://goose-docs.ai/docs/mcp/code-mode-mcp/)
7. [Kubernetes kubectl](https://kubernetes.io/docs/reference/kubectl/)
8. [GitHub CLI](https://cli.github.com/manual/)
9. [Prometheus HTTP API](https://prometheus.io/docs/prometheus/latest/querying/api/)
10. [Grafana Loki HTTP API](https://grafana.com/docs/loki/latest/reference/loki-http-api/)
11. [OpenTelemetry](https://opentelemetry.io/docs/)

LinkedIn and Medium editions: not published yet.
