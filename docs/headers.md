# v1 header contracts

English | [中文](headers.zh.md)

**Status:** draft · **Version:** 0.1 · **Scope:** public TypeScript declarations only

This document explains the first code in the repository: the v1 header files
for the DSH Daily Life bundle. They fix the contracts that the architecture
document leaves at the prose level, before any provider adapter or runtime
behavior is written.

## Why headers first

The architecture baseline (M0) fixed boundaries and decisions. M1 now needs a
stable public surface so the core, the connector packages, the model-facing
tools, and the client can be developed against the same vocabulary. The header
answers three questions and nothing else:

1. What does `DailyLifeService` expose to the tool surface and the client?
2. What may a third-party connector rely on?
3. Which policy, registry, configuration, and session-event shapes are part of
   the contract?

There is no storage schema, no provider adapter, no tool registration, and no
UI in this change.

## Package layout

```
packages/
  connector-kit/   # provider-facing SPI and shared value types
  core/            # DailyLifeService, domain records, policy, registry, config
```

The dependency rule is the one from the architecture: `core` depends on
`connector-kit`; `connector-kit` depends on nothing in this repository. A
connector package imports only `dsh-daily-life-connector-kit`. The client will
depend on host contracts, never on core internals.

Both packages are marked private and expose TypeScript source. A build pipeline
and the bundle package arrive with the first runtime implementation.

## The service surface

`DailyLifeService` is an abstract Cordis `Service`, registered as
`ctx.dailyLife`. Every public method returns `DailyResult<T>`; expected domain
failures are values, not exceptions.

| Method | Model tool | Side effect | Approval |
|---|---|---|---|
| `search` | `daily_*_search` / `daily_ride_quote` | none | no |
| `prepare` | `daily_*_prepare` | local draft + provider quote | no |
| `commit` | `daily_commit` | money / handoff | **yes, always** |
| `status` | `daily_status` | none | no |
| `cancel` | `daily_cancel` | provider cancellation | when a fee applies |
| `listOrders` | `daily_orders` | none | no |
| `listAddresses` | `daily_addresses` | none | no |
| `listPassengers` | `daily_passengers` | none | no |
| `accountStatus` | `daily_account` | none | no |

`commit` accepts only a draft id, the expected total, the summary the model
showed, and the tool invocation. It deliberately cannot accept a payload, so a
model cannot mutate the priced order between prepare and commit.

## Lifecycle and dependencies

- Construction registers the service and performs no I/O.
- `[Service.init]` opens the storage domain, builds the connector registry, and
  starts the order monitor. A failure fails plugin load.
- Storage handles and timers are owned through `ctx.effect`; unloading the
  plugin closes the domain and stops the monitor.
- Injected host seams: `storageDomain`, `credentials`, `approval`, `schedule`.
- Public calls are valid only after initialization resolves.

## Connector SPI

`connector-kit` declares `Connector`, `ConnectorContext`, capabilities, quote
and commit inputs, the canonical provider status vocabulary, and typed
`ConnectorError` codes. Optional members are called only when the matching
capability is declared.

Raw `ResolvedAddress` and `ResolvedPassenger` values exist only for the
duration of one connector call. The SPI states that a connector must not retain
or log them.

## Policy, registry, configuration, events

- `PolicyEngine.evaluate` is pure and returns `allow`, `needs_approval`, or
  `deny` with a stable rule id. The implementation re-evaluates policy after
  approval, before any side effect.
- `ConnectorRegistry` owns resolution, ordering, and the per-provider circuit.
- `DailyLifeConfig` mirrors the deployment shape: providers, policy, monitor,
  privacy, and handoff schemes. Approval has no configuration key in v1.
- `events.ts` declares `daily-life/order-changed` on `SessionEventMap` and the
  `daily-life` message source, so replay and follow-ups share one durable
  vocabulary.

## Deliberately absent

- Concrete adapter packages and provider-specific fields.
- Storage table schemas and migrations; they depend on the chosen backend.
- `defineTool` schemas and skill text; they follow the stable types above.
- Web client nodes and settings cards.
- Any approval bypass: v1 always asks.

## Checking

```sh
pnpm install
pnpm typecheck
```

The check compiles the declarations with `strict`,
`exactOptionalPropertyTypes`, and `noUncheckedIndexedAccess`. It is a type
check only; there is nothing to run yet.
