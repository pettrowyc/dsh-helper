English | [中文](README.md)

# dsh-helper

**DSH Daily Life** — a [DSH](https://github.com/deepseek-ai/deepseek-harness) bundle that lets you complete everyday transactions in conversation: ordering food, hailing a ride, and booking a ticket.

The model gets a small set of audited tools; the plugin owns quote validation, policy, approvals, durable order state, and provider integration.

## At a glance: one order's journey

```mermaid
flowchart LR
    A["You: <br/>「A large iced americano to the office」"] --> B["*_prepare<br/>search · compare · draft"]
    B --> C{"Changed your mind?"}
    C -- "yes" --> B
    C -- "confirm" --> D["daily_commit<br/>re-validate · approval"]
    D --> E["Open the provider checkout<br/>you pay"]
    E --> F["Order card<br/>delivery reminder"]
```

## How it works

Two design choices shape everything:

- **Prepare, confirm, then execute.** A `*_prepare` tool turns an intent into an exact, priced draft. A single `daily_commit` tool re-validates the quote, asks for your approval through DSH's approval seam, and only then talks to the provider. An ambiguous model turn can never become an unintended purchase.
- **Handoff-first.** Consumer ordering APIs are commonly closed, so v1 targets *deep-link handoff* (L1): the plugin prepares the exact order and opens the provider's own checkout, where you pay. The plugin never stores card data and never executes unattended payments. Where a partner API is available, the same connector interface can execute the order directly (L2) without changing the model-facing contract.

## What's in the repo

| Package | Role |
|---|---|
| `dsh-daily-life` | The installable bundle: patch rows, skills, docs, install manifest |
| `dsh-daily-life-core` | Domain logic independent of providers (tools, policy, state machines) |
| `dsh-daily-life-connector-kit` | Connector SPI, shared types, fake connector, contract test suite |
| `dsh-daily-life-food` / `-ride` / `-travel` | Provider adapters, one per domain |
| `dsh-daily-life-client` | Browser client plugin: settings, approval details, order cards |

Dependency rule: `core` → `connector-kit` ← adapters. `core` never imports an adapter.

```mermaid
flowchart TB
    T["DSH host<br/>model + tool registry"]
    CORE["core<br/>tools · policy · state machines"]
    KIT["connector-kit<br/>SPI · fake connector · contract tests"]
    FOOD["food adapter"]
    RIDE["ride adapter"]
    TRAVEL["travel adapter"]
    CLIENT["client<br/>settings · approval details · order cards"]

    T --> CORE
    CORE --> KIT
    KIT --> FOOD
    KIT --> RIDE
    KIT --> TRAVEL
    CLIENT -. "browser side" .-> T
```

## Status

This repository currently holds the **architecture baseline** (M0). Implementation starts with the food vertical slice (M1).

- [Architecture (English)](docs/architecture.md) — source of truth
- [架构说明（中文）](docs/architecture.zh.md)

## Roadmap

| Milestone | Scope |
|---|---|
| M0 — Architecture | This document, decision log, repository skeleton |
| M1 — Food vertical slice | Prepare and hand off a food order with one approval |
| M2 — Ride | Book or hand off a ride and track it |
| M3 — Travel | Prepare and hand off a train ticket |
| M4 — Assisted ordering | L2 partner connector(s), reconciliation |
| M5 — Hardening / beta | i18n, packaging, security review |

The critical path is **provider access**, not code.

## Requirements

- DSH `>=0.2.2-rc.5 <0.3.0` (tested on `0.2.2-rc.5`)
- pnpm workspace
