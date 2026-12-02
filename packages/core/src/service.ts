/**
 * The v1 header of `DailyLifeService`, the core of the bundle.
 *
 * The service is the only component that owns the draft → quote → approval →
 * order lifecycle. It resolves the enabled connector, evaluates policy,
 * requests human approval, persists every transition, and publishes a
 * durable order event. The model-facing tools are a thin validation and
 * rendering layer over this contract; connectors never see policy or
 * approval.
 *
 * ## Lifecycle
 *
 * 1. The bundle's `apply` constructs the concrete subclass. Construction only
 *    registers `ctx.dailyLife`; it performs no I/O.
 * 2. Cordis calls the implementation's {@link Service.init}. That step opens
 *    the storage domain, builds the connector registry, and starts the order
 *    monitor. A rejection fails plugin load rather than serving a half-ready
 *    service.
 * 3. The implementation owns its storage handle and timers through
 *    `ctx.effect`, so unloading the plugin closes the domain and stops the
 *    monitor. In-flight calls observe their invocation signals and settle
 *    before shutdown.
 * 4. Public calls are only valid after initialization resolves. They never
 *    throw for an expected domain outcome; they return {@link DailyResult}.
 *
 * ## Dependencies
 *
 * The implementation injects the host seams `storageDomain`, `credentials`,
 * `approval`, and `schedule`. It must not reach a connector, an approval
 * answerer, or a storage backend anywhere else.
 *
 * @module dsh-daily-life-core/service
 */

import { Service, type Context } from '@deepseek-ai/cordis'
import type { DailyLifeConfig } from './config.ts'
import type {
  AccountList,
  AccountRequest,
  AddressList,
  AddressesRequest,
  CancelOutcome,
  CancelRequest,
  CommitRequest,
  CommittedOrder,
  DailyResult,
  OrderList,
  OrderView,
  OrdersRequest,
  PassengerList,
  PassengersRequest,
  PrepareRequest,
  PreparedDraft,
  SearchRequest,
  SearchResults,
  StatusRequest,
} from './types.ts'

/**
 * The public service contract. A concrete subclass is registered as
 * `ctx.dailyLife` by the bundle plugin.
 */
export abstract class DailyLifeService extends Service {
  /** Host services that must be present before this service initializes. */
  static inject: string[] = ['storageDomain', 'credentials', 'approval', 'schedule']

  protected constructor(ctx: Context, name = 'dailyLife') {
    super(ctx, name)
  }

  /** The validated deployment configuration this instance serves. */
  abstract readonly config: DailyLifeConfig

  /**
   * Open the storage domain, build the registry, and start monitoring.
   * Called by Cordis after injected services are available.
   */
  protected abstract [Service.init](): Promise<void>

  /**
   * Find normalized offers. Read-only and approval-free; returns at most five
   * offers with provider capability and error facts attached.
   */
  abstract search(request: SearchRequest): Promise<DailyResult<SearchResults>>

  /**
   * Turn an intent into a priced, persisted draft. Read-only at the provider
   * in the sense that no order is created, although a quote may be requested.
   * The returned summary is the exact text the model must show before commit.
   */
  abstract prepare(request: PrepareRequest): Promise<DailyResult<PreparedDraft>>

  /**
   * Re-quote, re-evaluate policy, request one human approval bound to the
   * quote hash, then execute or hand off. Never accepts a payload: only the
   * stored draft and the expected total.
   */
  abstract commit(request: CommitRequest): Promise<DailyResult<CommittedOrder>>

  /** Read the current order projection. */
  abstract status(request: StatusRequest): Promise<DailyResult<OrderView>>

  /**
   * Cancel an order, or start a refund after completion. A fee-bearing
   * cancellation goes through the same approval gate as commit.
   */
  abstract cancel(request: CancelRequest): Promise<DailyResult<CancelOutcome>>

  /** List active and recent orders, newest first. */
  abstract listOrders(request?: OrdersRequest): Promise<DailyResult<OrderList>>

  /** List saved addresses as labels plus masked previews. */
  abstract listAddresses(request?: AddressesRequest): Promise<DailyResult<AddressList>>

  /** List saved passengers as labels plus masked identity summaries. */
  abstract listPassengers(request?: PassengersRequest): Promise<DailyResult<PassengerList>>

  /** Show account binding state and the next binding step for each domain. */
  abstract accountStatus(request?: AccountRequest): Promise<DailyResult<AccountList>>
}

declare module '@deepseek-ai/cordis' {
  interface Context {
    /** The bundle's core service, present while the core plugin is mounted. */
    dailyLife: DailyLifeService
  }
}
