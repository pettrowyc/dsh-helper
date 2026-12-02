English | [中文](roadmap.zh.md)

# DSH Daily Life — Roadmap

**Status:** Draft for review · **Version:** 0.2 · **Date:** 2026-12-02
**Expands:** [Architecture §18 — Roadmap](architecture.md#18-roadmap) · **Repository:** [`pettrowyc/dsh-helper`](https://github.com/pettrowyc/dsh-helper)

This document turns the roadmap table in the architecture into an executable plan. For every milestone it states the objective, the user-visible demo, the work items, the dated window, the exit criteria, the gates and what is explicitly out of scope. The architecture remains the authority on design; this document is the authority on execution order, schedule and completion evidence. If the two disagree on design, fix this document. If they disagree on the order of work or on what counts as done, fix the architecture's summary table.

## 1. How to read this plan

- **Milestones** are shippable increments. Each one ends with a demo a person can watch and a checklist a reviewer can verify.
- **Workstreams** (section 5) cut across milestones: core, connectors, client, platform, quality/security, docs/compliance.
- **Dates are planning targets, not commitments.** They are re-baselined at every gate (section 7). The only external variable that can move them by more than a week is provider access (Q1 and the partner sandbox); Q4 blocks M3 specifically.
- **Relative sizes** (S/M/L) describe engineering effort, not calendar time. Calendar time includes review, buffer and the provider waits already visible in the plan.
- The plan assumes the architecture is accepted as-is. A design change that invalidates a milestone's scope is handled by updating both documents in the same pull request.

## 2. Planning assumptions

| Assumption | Value | If it changes |
|---|---|---|
| Team | 1 full-time engineer, plus review at ~20% | A second engineer compresses M2/M3 and pulls beta forward by about four weeks (section 8) |
| Working pattern | 5-day weeks, 20% buffer inside each window | Buffer is consumed before any date moves |
| Calendar | 2027 Spring Festival (2027-02-06) blocks 2027-02-08 → 2027-02-19 | No work is scheduled across it; M2 starts 2027-02-22 |
| Provider access | Deep-link/H5 handoff is available for the first provider per domain | The related adapter slips week-for-week; core and client work continue on the fake connector |
| Partner API (L2) | Negotiated in parallel; sandbox available by 2027-04-16 | M4 is descoped from beta at G6; beta ships on L1 if Q2 allows it (section 7) |
| DSH version | Pinned to `0.2.2-rc.5`, range `>=0.2.2-rc.5 <0.3.0` | A compatibility run is inserted before any milestone exit |
| Scope | v1 = food, ride, travel; no payments, no unattended ordering, no browser automation | Any scope addition moves the affected milestone's exit date |

## 3. Milestones at a glance

| Milestone | Window | Size | Objective | Exit evidence | Gate |
|---|---|---|---|---|---|
| **M0 — Architecture baseline** | 2026-11-30 → 2026-12-11 | S | Boundaries, safety model, workspace and packaging proven | Architecture accepted; ADR statuses owned; CI green; client spike and tarball install demonstrated | G0 |
| **M1 — Food vertical slice (L1)** | 2026-12-14 → 2027-02-05 | L | One approved food order, handed off, tracked, restart-safe | Demo of the full journey with one approval; security and restart checks green | G1, G2, G3 |
| **M2 — Ride (L1/L2)** | 2027-02-22 → 2027-03-26 | M | Book or hand off a ride and track it truthfully | Demo of quote → approval → handoff/booking → tracking → reminder | — |
| **M3 — Travel (L1)** | 2027-03-29 → 2027-05-07 | M | Prepare and hand off a train ticket without leaking identity data | Demo plus a PII/consent audit of the booking path | G4 |
| **M4 — Assisted ordering (L2)** | 2027-05-10 → 2027-07-02 | L | One real L2 order end to end, webhook-safe | Sandbox order E2E, replay test, reconciliation report | G5, G6 |
| **M5 — Hardening / beta** | 2027-07-05 → 2027-08-20 | M | Beta-quality packaging, docs, security and performance | Beta checklist, no open high-severity findings, SLO measurements | G7 |

Target: **beta on 2027-08-20**, contingent on L1 being acceptable for launch (Q2) and on provider access for food, ride and travel. M4 can be descoped at G6 (2027-07-02) without moving beta when Q2 allows an L1-first launch.

## 4. Schedule

```mermaid
gantt
  title DSH Daily Life roadmap (planning baseline)
  dateFormat YYYY-MM-DD
  axisFormat %m-%d
  section Milestones
  M0 Architecture baseline      :m0, 2026-11-30, 2026-12-11
  M1 Food vertical slice (L1)   :m1, 2026-12-14, 2027-02-05
  M2 Ride (L1/L2)               :m2, 2027-02-22, 2027-03-26
  M3 Travel (L1)                :m3, 2027-03-29, 2027-05-07
  M4 Assisted ordering (L2)     :m4, 2027-05-10, 2027-07-02
  M5 Hardening and beta         :m5, 2027-07-05, 2027-08-20
  section Gates
  G0 M0 accepted                :milestone, g0, 2026-12-11, 0d
  G1 provider decision          :milestone, g1, 2026-12-18, 0d
  G2 L1 launch and surface      :milestone, g2, 2027-01-15, 0d
  G3 M1 exit review             :milestone, g3, 2027-02-05, 0d
  G4 identity storage           :milestone, g4, 2027-03-05, 0d
  G5 partner sandbox            :milestone, g5, 2027-04-16, 0d
  G6 M4 exit or descope         :milestone, g6, 2027-07-02, 0d
  G7 beta                       :milestone, g7, 2027-08-20, 0d
```

The table is the source of truth; the diagram is a convenience view.

| Milestone | Weeks | Start | End | Buffer inside the window | Hard external dependency |
|---|---|---|---|---|---|
| M0 | 2 | 2026-11-30 | 2026-12-11 | 2 days | Client packaging spike |
| M1 | 8 | 2026-12-14 | 2027-02-05 | 1 week | First food deep-link/H5 spec (G1) |
| M2 | 5 | 2027-02-22 | 2027-03-26 | 3 days | Ride provider access; geocoder choice |
| M3 | 6 | 2027-03-29 | 2027-05-07 | 4 days | Travel provider access; Q4 identity storage (G4) |
| M4 | 8 | 2027-05-10 | 2027-07-02 | 2 weeks | Partner sandbox by G5 (2027-04-16) |
| M5 | 7 | 2027-07-05 | 2027-08-20 | 1 week | M1–M4 exit (or M4 descoped at G6) |

M1 is the schedule anchor: it produces the core, the connector kit, the client patterns and the test harness that every later milestone reuses. M2 and M3 are sequential in the base plan because they share one engineer; they overlap only in the parallel option (section 8).

## 5. Workstreams

| ID | Workstream | Owns | First exercised | Repeated in |
|---|---|---|---|---|
| W1 | Core domain and safety | State machines, policy, approval, idempotency, reconciliation, monitor, session events | M1 | M2–M4 |
| W2 | Connector kit and adapters | SPI, fake connector, contract suite, one provider adapter per domain, L2 partner connector | M1 | M2–M4 |
| W3 | Client experience | Settings, approval details, order/ride/ticket cards, handoff fallbacks | M1 | M2–M3, M5 |
| W4 | Platform and packaging | Workspace, CI, bundle patch, `engines.dsh`, install, versioning, i18n plumbing | M0 | M1, M5 |
| W5 | Quality and security | Test levels, injection corpus, leak scans, restart tests, SLO measurement, security review | M1 | every milestone |
| W6 | Docs and compliance | Architecture, user guide, connector guide, privacy/PIPL, provider terms | M0 | every milestone |

Every milestone exit requires the relevant W5 and W6 evidence, not only the feature.

## 6. Milestone detail

### M0 — Architecture baseline

**Window:** 2026-11-30 → 2026-12-11 (2 weeks). The written architecture is done; the workspace, the CI skeleton and the client spike remain.

**Objective.** Agree the boundaries and the safety model, and prove that an out-of-tree client plugin can be built and installed against the pinned DSH version before any order code exists.

**Work items**

- Accept the architecture (English source of truth, Chinese translation) and record ADR-001 → ADR-010 with status, owner and date.
- Create the pnpm workspace skeleton for `core`, `connector-kit`, the three adapter packages, the bundle and the client package, with strict TypeScript, lint and a CI pipeline.
- Run the client packaging spike: build the lazy-CJS browser half, mount it as a Loader row, render a hello-world conversation card, register one tool call, and boot the profile with `--dump-config`.
- Prove tarball install into a clean DSH home and clean unload (timers, listeners, domain handles disposed).
- Name owners and dates for Q1, Q2 and Q3; record Q7 retention defaults; confirm the Q8 position (no raw MCP money tools).

**Exit criteria**

- [ ] Architecture reviewed and accepted by the project owner; every ADR has a status (`accepted` or `proposed`), owner and date.
- [ ] Empty workspace passes lint, typecheck and the unit-test skeleton in CI.
- [ ] Spike demonstrates: the client card renders, a tool call executes and returns a canonical result, and the profile boots on DSH `0.2.2-rc.5`.
- [ ] Bundle tarball installs into a clean profile, then unloads without leaked registrations.
- [ ] Q1/Q2/Q3 have named owners and target dates; Q7 defaults are written down.

**Out of scope.** Provider adapters, real orders, any UI beyond the hello-world card.

---

### M1 — Food vertical slice (L1)

**Window:** 2026-12-14 → 2027-02-05 (8 weeks). **Gate:** G1 (provider decision) by 2026-12-18; G2 (L1 launch and surface) by 2027-01-15; exit review G3 on 2027-02-05.

**Objective.** In one conversation, a user prepares a real-priced food order against one provider's handoff, approves once, receives a checkout link, and sees the order reach completion or expiry — with no duplicate submission across a restart and no unapproved side effect.

**Demo.** "Order a large iced americano from the café near my office, no sugar." The agent shows options, prepares a draft, the approval prompt shows merchant, items, total and mode, the user approves once, the card offers the checkout link, the status moves to `handed_off`, and after the user pays it reaches `completed`. Then the demo restarts DSH mid-commit and shows a single reconciled order.

**Weekly plan**

| Week | Focus | Checkpoint |
|---|---|---|
| 1 (12-14) | `connector-kit` SPI, error taxonomy, fake connector, contract harness skeleton | SPI frozen for M1 scope |
| 2 (12-21) | Core service, storage domain v1, draft/quote/order state machines on the fake | Prepare → quote → approval works on the fake |
| 3 (12-28) | Policy v1, tool surface, canonical result/error contract, redaction | Tools return contract-shaped results |
| 4 (01-04) | Approval integration, idempotency write-ahead, single in-flight commit, startup reconciliation | Mid-commit restart test passes |
| 5 (01-11) | `daily-life/order-changed` events, monitor with backoff, reminder stubs | Status events replay into the same state |
| 6 (01-18) | Client plugin: settings, approval details, order/handoff card; text-only fallback | UI spike merged; text-only profile works |
| 7 (01-25) | Real food L1 adapter, contract tests against fixtures, injection and leak tests | Adapter passes the contract suite |
| 8 (02-01) | Hardening, docs, demo recording, exit review | G3 evidence pack complete |

**Work items**

- *Core (W1):* `DailyLifeService`; draft/quote/order/`unknown` lifecycle; policy v1 (caps, time window, address allowlist, category lists, velocity, quote freshness); approval bound to draft and quote hash; idempotency and reconciliation; monitor polling; session events and compact context injection; retention enforcement (drafts 24 h, orders 180 d); `daily_food_search`, `daily_food_prepare`, `daily_commit`, `daily_status`, `daily_cancel`, `daily_orders`, `daily_addresses`, `daily_account`.
- *Kit (W2):* SPI types, capability descriptor, typed errors, money/time normalisation, fake connector with the eight scenarios from the architecture, adapter contract suite.
- *Food adapter (W2):* one provider, L1, search/quote/commit/handoff link; capability descriptor declares what is missing (for example no `status`); recorded fixtures; nightly drift job.
- *Bundle (W4):* patch rows, config schema and validation, `engines.dsh`, install manifest, `daily-life` and `food-ordering` skills with the tool/field existence test, headless commit refusal.
- *Client (W3):* settings card for limits and default address; approval detail; order/handoff card with an explicit "not yet ordered" state; actionable error card; HTTPS/scheme fallback documented.
- *Quality (W5):* unit tests (money, policy, state, idempotency, redaction); contract tests (fake + adapter); integration with a fake approval answerer covering allowed/rejected/cancelled/unavailable; E2E L1 with a sandbox; injection corpus; PII/secret leak scan; restart and unload tests.
- *Docs (W6):* quickstart, provider setup, privacy note, troubleshooting, demo recording.

**Exit criteria**

- [ ] One food order completes with exactly one approval; the prompt shows merchant, items, total, ETA and mode.
- [ ] No order or handoff exists without an approval record; rejected, cancelled and unavailable paths produce no side effect.
- [ ] A restart between the provider call and the result store yields exactly one order, reconciled by `clientOrderId`.
- [ ] A stale quote or changed total blocks the commit and requires a new prepare; the model cannot supply a price.
- [ ] No token, raw address, phone number or identity value appears in session logs, tool results or debug logs (automated scan green).
- [ ] Injected instructions in merchant or menu text cannot trigger a commit; provider text is fenced as data.
- [ ] Text-only profile prepares and reads status; `daily_commit` is refused with a clear message when no answerer exists.
- [ ] `daily_account` and `daily_status` report capability limits truthfully instead of pretending to track.
- [ ] Contract tests pass for the fake and the real adapter; the nightly drift job is green for a week.
- [ ] DSH boot smoke test and unload/dispose test pass on the pinned version.
- [ ] Docs and a demo recording exist; Q2 (L1 acceptable for v1 launch) is answered.

**Out of scope.** Ride and travel, L2, webhooks, auto-approval, multi-user, native apps, browser automation, merchant catalog scraping at scale.

---

### M2 — Ride (L1/L2)

**Window:** 2027-02-22 → 2027-03-26 (5 weeks). **Gate:** none blocking; the geocoder choice is confirmed in week 1.

**Objective.** Quote and prepare a ride, book it through a partner API or hand it off, and track the driver/ETA through a truthful status card and reminders.

**Demo.** "Book a ride to Terminal 3 at 07:30 tomorrow." The agent compares quotes, confirms pickup/drop-off and car type, prepares, gets one approval, hands off or books, then shows the driver/ETA card and fires a pickup reminder 20 minutes before.

**Work items**

- Ride quote and prepare: `PlaceRef` handling, pickup/drop-off, car type, `departAt`, policy extensions for time and place.
- Geocoding: one geocoder behind an adapter, raw coordinates kept in the store, labels/POIs to the model; failure and ambiguity paths return actionable errors.
- Adapter: one L1 (or L2, if access exists) ride connector; contract tests; capabilities that admit missing driver tracking.
- Monitor: ride status polling, driver-assigned and arriving status changes, stale-status handling, terminal-state stop.
- Reminders through `ctx.schedule`: pickup reminder, duplicate prevention, "asks, does not assert" wording.
- Client: ride card with status timeline, ETA, driver/vehicle summary, cancel button.
- Cancel/refund: fee disclosure before approval, provider confirmation before claiming success.
- Quality: geocode failure, stale tracking, provider cancellation, restart, and no-raw-coordinate tests.

**Exit criteria**

- [ ] A ride is quoted, approved once and either booked (L2) or handed off (L1).
- [ ] Tracking shows only provider-confirmed states; a missing capability is surfaced, not invented.
- [ ] The pickup reminder fires once, survives restart and does not duplicate.
- [ ] A fee-charging cancellation requires its own approval and records the provider outcome.
- [ ] No raw coordinates, phone numbers or addresses appear in the session log or tool results.
- [ ] Contract tests and a demo recording exist; ride does not regress the food vertical.

**Out of scope.** Multi-stop routes, pooled rides, fare bidding, in-app driver chat, international addresses.

---

### M3 — Travel (L1)

**Window:** 2027-03-29 → 2027-05-07 (6 weeks). **Gate:** G4 (Q4 identity storage) answered by 2027-03-05.

**Objective.** Prepare and hand off a train ticket with passenger references, seat preference and an itinerary attachment, while keeping identity data out of the model-visible log and deleting it on schedule.

**Demo.** "Find the 08:00 high-speed train to Hangzhou on Friday, second class, window seat." The agent presents three options, prepares the itinerary with stored passenger references, gets one approval, hands off, and attaches the itinerary; the log and tool results contain only labels and masked previews.

**Work items**

- Train search and prepare: route/date, class, seat preference, segment model, top-3 presentation.
- Passenger enrollment: settings or verified import, per-booking consent, identity references resolved only at execution, masked previews.
- Q4 implementation: identity storage decision (local store, OS keychain or vault), encryption at rest, per-booking consent record, deletion after the booking window.
- Adapter: one travel L1 connector; availability quirks; typed refusals when a seat or class is unavailable.
- Client: travel card, itinerary attachment node, consent prompt with a plain-language explanation.
- Policy: per-booking consent, identity-purpose limitation, retention and deletion.
- Quality: PII audit (session log, tool results, logs, audit records), consent and deletion tests, provider failure tests.

**Exit criteria**

- [ ] A train ticket is searched, prepared and handed off with one approval.
- [ ] Identity numbers never appear in the session log, tool results, debug logs or audit payloads; only masked previews do.
- [ ] Per-booking consent is recorded and required; revocation and deletion remove stored identity data.
- [ ] The itinerary attachment opens in the client and contains no data the user has not approved sharing.
- [ ] Contract tests and a demo recording exist; food and ride do not regress.
- [ ] A PII review signs off the booking path against the architecture's privacy rules.

**Out of scope.** Flights and hotels beyond the first connector, international travel, group bookings, visa or insurance services.

---

### M4 — Assisted ordering (L2)

**Window:** 2027-05-10 → 2027-07-02 (8 weeks, including a 2-week partner-access buffer). **Gate:** G5 — partner agreement and sandbox by 2027-04-16. **Fallback:** G6 (2027-07-02) descopes M4 from beta if the sandbox is not available.

**Objective.** One real L2 order end to end in a partner sandbox: partner OAuth, direct submission, truthful status, webhook handling that survives replay and reordering, receipts and refunds.

**Demo.** In the sandbox, the agent prepares an order, the human approves once, the order is submitted through the partner API, a webhook confirms it, a duplicated and an out-of-order webhook change nothing, and a refund is recorded only after the provider confirms it.

**Work items**

- Partner connector: OAuth/API-key linking from settings, token rotation, least-privilege scopes, sandbox configuration.
- Direct commit with `clientOrderId`, status lookup, provider order id, receipts as attachments.
- Webhooks: signature verification, event-id deduplication, out-of-order handling, allowlisted event types, no new purchase from an event.
- Reconciliation: `unknown_outcome` resolution, startup scan, manual "check status" tool path.
- Multi-provider routing: tier, price, ETA and health ranking; L2 preferred for the same outcome; L1 fallback when unhealthy.
- Refunds/chargebacks: provider-owned rules, explicit fee display, no premature success claims.
- Kill switch: disable a connector without uninstalling; contract tests for L2 error paths.
- Compliance: provider terms review, Q5 answer, legal sign-off for assisted ordering.

**Exit criteria**

- [ ] One L2 order completes end to end in the sandbox with exactly one approval and one submission.
- [ ] A duplicated and an out-of-order webhook leave the order state unchanged; reconciliation resolves `unknown` correctly.
- [ ] Provider status is mapped to the shared enum; unmapped states surface as `unknown`, not success.
- [ ] A refund is recorded only after provider confirmation; the plugin never claims money moved early.
- [ ] L2 still requires approval; auto-approval remains off; a provider circuit opens on failure and falls back to L1.
- [ ] Kill switch drill passes; contract tests, security tests and a demo recording exist.

**Out of scope.** Auto-approval, L3 autonomous ordering, multi-user accounts, cross-provider price arbitrage.

---

### M5 — Hardening / beta

**Window:** 2027-07-05 → 2027-08-20 (7 weeks). **Gate:** G7 beta on 2027-08-20.

**Objective.** Make the plugin installable, documented, secure and measurable enough for a beta.

**Work items**

- i18n: extract strings, complete `zh-CN` and `en`, currency/timezone handling, no hardcoded copy in tools, skills or UI.
- Packaging: versioning, provenance, tarball and git-install instructions, clean-profile install, upgrade from 0.1, uninstall.
- Security review: refresh the threat model, expand the injection corpus, dependency audit, secret scan, approval-bypass review, kill-switch drill.
- Privacy: retention enforcement, export and delete UX, PIPL documentation, receipt handling.
- Performance: quote p95 < 3 s on a healthy provider, startup and monitor load, memory, no unbounded polling.
- Accessibility: keyboard and screen-reader baseline, no color-only status.
- Beta operations: support runbook, known-issues list, telemetry-free diagnostics, beta checklist.

**Exit criteria**

- [ ] Beta checklist complete; every milestone's demo scenario replays on the beta build.
- [ ] No open high-severity security findings; the injection corpus and leak scans are green.
- [ ] SLOs measured during a two-week dogfood: zero duplicate charges, ≥ 99% of commits succeed or reconcile definitively.
- [ ] Export and delete are verified; deletion removes local data and states that provider-side orders are unchanged.
- [ ] Clean-profile install, upgrade and uninstall all pass; `engines.dsh` matches the tested range.
- [ ] Docs complete: user guide, connector authoring guide, privacy/retention, troubleshooting.
- [ ] Kill switch and connector disable are tested in a live profile.

**Out of scope.** Hosted/multi-user service, new domains, L3, marketplace listing.

## 7. Critical path, gates and external waits

The critical path is **provider access and trust**, not code:

1. **G1 (2026-12-18) — first food provider.** A deep-link/H5 spec unblocks the only work in M1 that cannot run on the fake connector. If it slips, the adapter slips week-for-week and G3 moves; core, client and security work continue.
2. **G2 (2027-01-15) — product decisions.** Q2 (is L1 acceptable for v1 launch?) and Q3 (web first, desktop first or both?) determine whether M4 is launch-critical and how much client work M1 and M5 carry.
3. **G4 (2027-03-05) — identity storage (Q4).** M3 cannot store passenger identities without it. Default if undecided: local durable store with encryption at rest and per-booking consent, re-reviewed in M5.
4. **G5 (2027-04-16) — partner sandbox and agreement.** M4 starts on 2027-05-10 only if the sandbox exists. Otherwise M4 is descoped at G6 and beta ships on L1, which is acceptable only if Q2 is answered as L1-first.
5. **G6 (2027-07-02) — L2 in or out.** Beta scope is frozen here. Adding L2 after G6 moves beta by at least six weeks.
6. **G7 (2027-08-20) — beta.** Requires M1–M3 complete and M4 either complete or formally descoped.

| Gate | Date | Decision / evidence | Owner | If missed |
|---|---|---|---|---|
| G0 | 2026-12-11 | Architecture accepted; spike and install proven | Project owner / eng | M1 start moves day-for-day |
| G1 | 2026-12-18 | Q1: first food provider and access mode | Product/business | Adapter work pauses; M1 exit moves week-for-week |
| G2 | 2027-01-15 | Q2: L1 acceptable for launch; Q3: primary surface | Product | M4 scope and client scope remain open; beta date at risk |
| G3 | 2027-02-05 | M1 exit review with evidence | Eng + reviewer | M2 starts late; dates cascade |
| G4 | 2027-03-05 | Q4: identity storage design | Security/eng | M3 preparation work can start; identity enrollment blocked |
| G5 | 2027-04-16 | Partner agreement and sandbox ready | Business | M4 descoped at G6; no beta impact if Q2 = L1 |
| G6 | 2027-07-02 | M4 exit or descope; beta scope frozen | Eng + product | Beta moves by the size of the added scope |
| G7 | 2027-08-20 | Beta checklist and SLO evidence | Eng + reviewer | Beta slips; no other milestone moves |

## 8. Schedule risks and options

| Risk | Effect on the plan | Mitigation |
|---|---|---|
| Q1 provider access delayed | M1 adapter and exit slip week-for-week | Build and test against the fake; keep the adapter contract suite ready; negotiate in parallel from M0 |
| No partner API by G5 | M4 drops out of beta | Beta on L1 (requires Q2); keep the connector interface stable so L2 can land later |
| Client packaging spike fails | M1 UI work replans; text-only is the fallback | Spike in M0; if the lazy-CJS format cannot be reproduced, ship text-only for beta and schedule the client as a follow-up |
| DSH `0.2.x` API churn | Compatibility work competes with features | Pin the tested release; run the boot smoke test on every PR; schedule one compatibility run per milestone |
| Identity storage (Q4) unresolved | M3 blocked at G4 | Default design is pre-agreed and reviewed; decision owner named at M0 |
| Single-engineer availability | Any absence moves the current milestone | Buffer per milestone; docs and ADRs keep work restartable; reviewer can unblock small PRs |
| Spring Festival and holidays | Two weeks lost in February | Already excluded from the calendar; M1 ends before it, M2 starts after it |
| Scope growth inside a milestone | Exit date moves | Out-of-scope lists per milestone; additions need an explicit trade against the exit criteria |

**Compression option (needs a second engineer).** Run M2 (ride) and M3 (travel) in parallel from 2027-02-22 with a shared core and separate adapter packages. That moves M4 to 2027-04-12 and beta to about 2027-07-23, four weeks earlier, at the cost of two adapters in review at once. It does not help if provider access is the constraint.

## 9. Definition of done and evidence

A milestone is done only when all of the following exist; the exit checklist in section 6 is the per-milestone version.

1. **Demo:** a recording of the scenario in a real DSH profile, on the pinned version, following the architecture's flow.
2. **Tests:** unit, contract, integration and the security checks named for that milestone, run in CI; the command and result are linked from the milestone review.
3. **Evidence for the invariants:** an approval record for every handoff or submission; zero duplicate submissions in restart tests; a leak scan proving no token, raw address, phone or identity data in logs and tool results.
4. **Docs:** the affected architecture sections, user-facing docs and this document updated in the same pull request; a changelog entry for user-visible behaviour.
5. **Scope honesty:** anything deferred is written in the milestone review with its new home, not silently dropped.
6. **Review:** a reviewer other than the author signs off on the exit checklist; the project owner accepts the milestone.

## 10. Tracking and maintenance

- One GitHub milestone per roadmap milestone (`M1 — Food vertical slice`, and so on); issues carry `m1`…`m5` plus `area/core`, `area/connector`, `area/client`, `area/platform`, `area/docs`, `area/security` labels.
- The exit checklists in section 6 are the source of truth for milestone status. The pull request that satisfies the last open criterion also checks the box and records the evidence link.
- Re-baseline this document at every gate: update the dates, the gate table and the changelog together. A date change without a gate decision is a planning error, not a schedule update.
- The architecture's §18 summary table links here and carries the target windows; when a window changes, update both files in the same pull request.
- Renegotiating a gate is normal; silently missing one is not. A missed gate is reported at the next milestone review with the reason and the recovery plan.

### Changelog

| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-12-02 | First expansion of architecture §18: milestones, workstreams, exit criteria, risks |
| 0.2 | 2026-12-02 | Added the dated schedule, gates, buffer policy and compression option |
