/**
 * Public domain and service types for `dsh-daily-life-core`.
 *
 * These declarations are the v1 header. They fix the vocabulary shared by the
 * runtime service, the model-facing tool surface, the policy engine, and the
 * connector registry. They intentionally contain no implementation.
 *
 * @module dsh-daily-life-core/types
 */

import type {
  Account,
  Capabilities,
  Domain,
  DraftItem,
  DraftPayload,
  FulfillmentMode,
  Handoff,
  Money,
  Offer,
  PlaceRef,
  RefundStatus,
  SeatPreference,
  SearchQuery,
  Tier,
  TimeWindow,
  TravelSegment,
} from 'dsh-daily-life-connector-kit'
import type { Agent } from '@deepseek-ai/dsh-agent'
import type { ToolCallId } from '@deepseek-ai/dsh-llm'

declare const draftIdBrand: unique symbol
declare const orderIdBrand: unique symbol

/** Stable identity of one draft. */
export type DraftId = string & { readonly [draftIdBrand]: true }

/** Stable identity of one order. */
export type OrderId = string & { readonly [orderIdBrand]: true }

/** Input to `prepare`. Provider selection stays optional until the core resolves it. */
export type DraftIntent =
  | {
      readonly domain: 'food'
      readonly providerId?: string
      readonly items: readonly DraftItem[]
      readonly addressId: string
      readonly deliveryWindow?: TimeWindow
      readonly note?: string
    }
  | {
      readonly domain: 'ride'
      readonly providerId?: string
      readonly pickup: PlaceRef
      readonly dropoff: PlaceRef
      readonly carType?: string
      readonly departAt?: string
    }
  | {
      readonly domain: 'travel'
      readonly providerId?: string
      readonly segments: readonly TravelSegment[]
      readonly passengerIds: readonly string[]
      readonly seatPreference?: SeatPreference
      readonly classCode?: string
    }

/** Lifecycle of the draft record itself. */
export type DraftStatus = 'draft' | 'quoted' | 'expired'

/** The full order status vocabulary rendered by tools, events, and UI. */
export type OrderStatus =
  | 'draft'
  | 'quoted'
  | 'awaiting_approval'
  | 'submitting'
  | 'submitted'
  | 'handed_off'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'unknown'
  | 'failed'
  | 'rejected'
  | 'expired'
  | 'refund_pending'
  | 'cancelled'

/** A stored draft. Its payload is frozen once quoted. */
export interface Draft {
  readonly id: DraftId
  readonly domain: Domain
  readonly providerId: string
  readonly payload: DraftPayload
  readonly quoteId?: string
  readonly status: DraftStatus
  readonly expiresAt: string
  readonly quoteHash?: string
  readonly createdAt: string
}

/** One redacted order timeline entry. */
export interface OrderTimelineEntry {
  readonly at: string
  readonly status: OrderStatus
  readonly message?: string
}

/** A stored order. Every draft produces at most one order. */
export interface Order {
  readonly id: OrderId
  readonly draftId: DraftId
  readonly clientOrderId: string
  readonly providerOrderId?: string
  readonly status: OrderStatus
  readonly total: Money
  readonly timeline: readonly OrderTimelineEntry[]
  readonly receiptRef?: string
  readonly updatedAt: string
}

/** A refund recorded against a completed order. */
export interface Refund {
  readonly id: string
  readonly orderId: OrderId
  readonly amount: Money
  readonly reason: string
  readonly status: RefundStatus
  readonly providerRef?: string
  readonly createdAt: string
}

/** One approval decision, paired with the host approval audit event. */
export interface ApprovalRecord {
  readonly id: string
  readonly draftId: DraftId
  readonly approvalRequestId: string
  readonly decision: 'allowed-once' | 'rejected' | 'cancelled' | 'unavailable'
  readonly quoteHash: string
  readonly at: string
}

/** Append-only audit entry. Never contains raw PII. */
export interface AuditEvent {
  readonly id: string
  readonly at: string
  readonly kind: string
  readonly orderId?: OrderId
  readonly providerId?: string
  readonly summary: string
  readonly redactedPayload: Readonly<Record<string, string | number | boolean | null>>
}

/** Pre-write idempotency record for one commit attempt. */
export interface IdempotencyRecord {
  readonly key: string
  readonly draftId: DraftId
  readonly requestHash: string
  readonly result?: 'submitted' | 'handed_off' | 'failed' | 'unknown'
  readonly createdAt: string
}

/** Geographic point kept in local storage, never shown raw to the model. */
export interface GeoPoint {
  readonly lat: number
  readonly lng: number
}

/** A saved address. The model sees only the label and a masked preview. */
export interface Address {
  readonly id: string
  readonly label: string
  readonly contactRef: string
  readonly addressRef: string
  readonly geo?: GeoPoint
  readonly isDefault: boolean
}

/** A saved passenger. Identity values never enter the session log. */
export interface Passenger {
  readonly id: string
  readonly label: string
  readonly identityRef: string
  readonly type: 'adult' | 'child' | 'infant'
}

/** Model-safe address preview. */
export interface AddressSummary {
  readonly id: string
  readonly label: string
  readonly maskedText: string
  readonly isDefault: boolean
}

/** Model-safe passenger preview. */
export interface PassengerSummary {
  readonly id: string
  readonly label: string
  readonly maskedIdentity: string
  readonly type: Passenger['type']
}

/** Model-safe account binding summary. */
export interface AccountSummary {
  readonly providerId: string
  readonly providerName: string
  readonly domain: Domain
  readonly status: Account['status']
  readonly scopes: readonly string[]
  readonly linkedAt: string
}

/** The provider facts shown to the model and UI. Internal endpoints never appear here. */
export interface ProviderSummary {
  readonly providerId: string
  readonly name: string
  readonly mode: FulfillmentMode
  readonly tier: Tier
  readonly capabilities: Capabilities
}

/** The tool call context needed to request approval and publish events. */
export interface ToolInvocation {
  readonly agent: Agent
  readonly callId: ToolCallId
  readonly signal: AbortSignal
}

/** Stable failure codes at the model-facing boundary. */
export type DailyErrorCode =
  | 'invalid_request'
  | 'draft_not_found'
  | 'draft_expired'
  | 'order_not_found'
  | 'quote_changed'
  | 'policy_denied'
  | 'approval_declined'
  | 'approval_unavailable'
  | 'provider_unavailable'
  | 'provider_rejected'
  | 'auth_required'
  | 'account_unlinked'
  | 'capability_missing'
  | 'rate_limited'
  | 'unknown_outcome'
  | 'internal_error'

/** The one failure shape every public operation returns. */
export interface DailyFailure {
  readonly ok: false
  readonly code: DailyErrorCode
  readonly message: string
  /** Present when the failure concerns an existing draft or order. */
  readonly draftId?: DraftId
  readonly orderId?: OrderId
  /** Present when one provider caused the failure. */
  readonly providerId?: string
  /** Redacted, JSON-safe context for UI and logs. */
  readonly details?: Readonly<Record<string, string | number | boolean | null>>
}

/** The one success shape every public operation returns. */
export interface DailySuccess<T> {
  readonly ok: true
  readonly value: T
}

/** A public operation either succeeds with its value or fails with a stable code. */
export type DailyResult<T> = DailySuccess<T> | DailyFailure

/** Input to `search`. */
export interface SearchRequest {
  readonly query: SearchQuery
  readonly providerId?: string
  readonly signal?: AbortSignal
}

/** One provider's contribution to a search response. */
export interface SearchProviderResult {
  readonly provider: ProviderSummary
  readonly offers: readonly Offer[]
  readonly failure?: DailyErrorCode
}

/** Result of `search`. At most five offers reach the model. */
export interface SearchResults {
  readonly domain: Domain
  readonly offers: readonly Offer[]
  readonly truncated: boolean
  readonly providers: readonly SearchProviderResult[]
}

/** Input to `prepare`. */
export interface PrepareRequest {
  readonly intent: DraftIntent
  readonly signal?: AbortSignal
}

/** The concise, price-bound summary returned by `prepare`. */
export interface PreparedDraft {
  readonly draftId: DraftId
  readonly domain: Domain
  readonly provider: ProviderSummary
  readonly summary: string
  readonly merchant?: string
  readonly total: Money
  readonly deliveryEtaMinutes?: number
  readonly quoteExpiresAt: string
  readonly requiresConfirmation: true
  readonly addressLabel?: string
  readonly passengerLabels?: readonly string[]
}

/** Input to `commit`. The model supplies the exact total it displayed. */
export interface CommitRequest {
  readonly draftId: DraftId
  readonly expectedTotal: Money
  readonly summary: string
  readonly invocation: ToolInvocation
}

/** Successful commit outcome. */
export interface CommittedOrder {
  readonly orderId: OrderId
  readonly status: 'submitted' | 'handed_off' | 'confirmed'
  readonly mode: FulfillmentMode
  readonly total: Money
  readonly handoff?: Handoff
  readonly providerOrderId?: string
  readonly timeline: readonly OrderTimelineEntry[]
}

/** Input to `status`. */
export interface StatusRequest {
  readonly orderId: OrderId
  readonly signal?: AbortSignal
}

/** Model- and UI-safe order projection. */
export interface OrderView {
  readonly orderId: OrderId
  readonly draftId: DraftId
  readonly domain: Domain
  readonly provider: ProviderSummary
  readonly status: OrderStatus
  readonly summary: string
  readonly total: Money
  readonly mode: FulfillmentMode
  readonly handoff?: Handoff
  readonly timeline: readonly OrderTimelineEntry[]
  readonly updatedAt: string
  /** True while the user must act, for example to finish a handoff payment. */
  readonly requiresUserAction: boolean
}

/** Input to `cancel`. A fee-bearing cancellation goes through approval. */
export interface CancelRequest {
  readonly orderId: OrderId
  readonly reason?: string
  readonly invocation: ToolInvocation
}

/** Result of `cancel`. */
export interface CancelOutcome {
  readonly orderId: OrderId
  readonly status: 'cancelled' | 'refund_pending' | 'refunded' | 'failed'
  readonly fee?: Money
  readonly refund?: {
    readonly id: string
    readonly amount: Money
    readonly status: RefundStatus
  }
  readonly message?: string
}

/** Input to `listOrders`. */
export interface OrdersRequest {
  readonly domain?: Domain
  readonly activeOnly?: boolean
  readonly limit?: number
  readonly signal?: AbortSignal
}

/** One row in the order list. */
export interface OrderSummary {
  readonly orderId: OrderId
  readonly domain: Domain
  readonly providerId: string
  readonly status: OrderStatus
  readonly summary: string
  readonly total: Money
  readonly updatedAt: string
  readonly requiresUserAction: boolean
}

/** Result of `listOrders`. At most ten orders reach the model. */
export interface OrderList {
  readonly orders: readonly OrderSummary[]
  readonly truncated: boolean
}

/** Input to `listAddresses`. */
export interface AddressesRequest {
  readonly signal?: AbortSignal
}

/** Result of `listAddresses`. */
export interface AddressList {
  readonly addresses: readonly AddressSummary[]
}

/** Input to `listPassengers`. */
export interface PassengersRequest {
  readonly signal?: AbortSignal
}

/** Result of `listPassengers`. */
export interface PassengerList {
  readonly passengers: readonly PassengerSummary[]
}

/** Input to `accountStatus`. */
export interface AccountRequest {
  readonly domain?: Domain
  readonly signal?: AbortSignal
}

/** Result of `accountStatus`. */
export interface AccountList {
  readonly accounts: readonly AccountSummary[]
  readonly nextSteps?: readonly string[]
}
