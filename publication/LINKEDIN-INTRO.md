# LinkedIn introductory post

MCP has made it much easier for AI agents to connect to tools. But connecting to more tools is not the same as using them efficiently.

In my new research article, **Code Mode for MCP: Rethinking Tool Execution, CLI Automation and Agent Efficiency**, I explore an architectural shift: letting an AI agent generate a constrained program that orchestrates approved tools, instead of routing every intermediate operation through repeated model inference.

The proposed production architecture brings together MCP, Code Mode, TypeScript, Kubernetes (`kubectl`), GitHub CLI (`gh`), Prometheus, Loki and Cloudflare APIs—with a host-controlled capability gateway, verifiable evidence and execution tracing.

I also explore an adaptive approach: **direct MCP for simple tasks, Code Mode for complex workflows, and reusable verified programs for recurring operations**.

This first article presents the architecture, connected code examples, design trade-offs and a research protocol. It does **not** claim performance gains we haven't measured. The follow-up will run an end-to-end comparison across correctness, token use, inference rounds, latency, cost and failures.

**Full article:** [Insert verified LinkedIn article URL after publication]
**Code, diagrams and references:** https://github.com/wakhan-ai/agent-codemode-research

I would welcome perspectives on where programmatic tool execution helps most—and where conventional MCP should remain the simpler choice.

#MCP #CodeMode #AIAgents #AIEngineering #TypeScript #Cloudflare #AgenticAI
