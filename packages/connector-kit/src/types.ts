/**
 * Provider-facing contract for DSH Daily Life connectors.
 *
 * A connector owns exactly one provider integration and one domain. It
 * normalizes provider data into the shared vocabulary below, never performs
 * approval or policy work, and never keeps raw customer PII after a call
 * returns. The core depends on this contract; this contract never depends on
 * the core.
 *
 * The declarations in this file are the v1 header: they fix the shape that
 * adapters may rely on. They intentionally contain no implementation.
 *
 * @module dsh-daily-life-connector-kit
 */

/** Version of the connector SPI in this package. A breaking change bumps it. */
export const CONNECTOR_API_VERSION = 1

/** Transaction vertical handled by the bundle. */
export type Domain = 'food' | 'ride' | 'travel'

/**
 * Connector capability tier.
 *
 * - `L0` discovery only, no side effects.
 * - `L1` handoff: prepare an order and open the provider's checkout page.
 * - `L2` assisted order: submit through a partner API after human approval.
 * - `L3` autonomous order: unattended submission. Not planned for v1.
 */
export type Tier = 'L0' | 'L1' | 'L2' | 'L3'

/** How an approved order reaches the provider. */
export type FulfillmentMode = 'handoff' | 'assisted'

/**
 * A monetary amount as an integer number of minor units plus an ISO 4217
 * currency code. Floating point amounts and implicit rounding are forbidden
 * across the whole bundle.
 */
export interface Money {
  /** Integer minor units, for example `1800` for CNY 18.00. */
  readonly amount: number
  /** ISO 4217 code, for example `CNY`. */
  readonly currency: string
}

declare const credentialRefBrand: unique symbol

/**
 * Opaque reference to a credential held by the host credential seam. The
 * connector resolves the value per operation through {@link CredentialResolver}
 * and must never log or persist it.
 */
export type CredentialRef = string & { readonly [credentialRefBrand]: true }

/** Lifecycle of one provider account binding. */
export type AccountStatus = 'linked' | 'unlinked' | 'expired' | 'revoked'

/**
 * Provider account metadata. Secret values live in the host credential seam;
 * this record only carries the reference and the granted scopes.
 */
export interface Account {
  readonly id: string
  readonly providerId: string
  readonly domain: Domain
  readonly externalUserId?: string
  readonly status: AccountStatus
  readonly scopes: readonly string[]
  readonly credentialRef?: CredentialRef
  readonly linkedAt: string
}

/** What this connector can do. Optional members are only called when the matching flag is true. */
export interface Capabilities {
  readonly search: boolean
  readonly quote: boolean
  readonly commit: boolean
  readonly status: boolean
  readonly cancel: boolean
  readonly handoff: boolean
  readonly holds: boolean
  readonly webhooks: boolean
  readonly tier: Tier
}

/** A place reference safe to show the model. Raw geocoding results stay in storage. */
export interface PlaceRef {
  readonly label: string
  readonly lat?: number
  readonly lng?: number
  readonly poiId?: string
}

/** One selectable item in a food offer. */
export interface DraftItem {
  readonly offerId: string
  readonly skuId: string
  readonly quantity: number
  readonly options?: readonly string[]
}

/** Local delivery window, expressed as ISO 8601 instants. */
export interface TimeWindow {
  readonly from: string
  readonly to: string
}

/** One point-to-point leg of a travel itinerary. */
export interface TravelSegment {
  readonly from: string
  readonly to: string
  /** Calendar date in ISO 8601 (`YYYY-MM-DD`). */
  readonly date: string
  readonly trainOrFlightNo?: string
}

/** Seat preference for a travel segment. */
export type SeatPreference = 'window' | 'aisle' | 'any'

/**
 * The domain-specific part of a draft. Provider-specific fields must not leak
 * into this union; provider quirks belong inside the adapter.
 */
export type DraftPayload =
  | {
      readonly domain: 'food'
      readonly providerId: string
      readonly items: readonly DraftItem[]
      readonly addressId: string
      readonly deliveryWindow?: TimeWindow
      readonly note?: string
    }
  | {
      readonly domain: 'ride'
      readonly providerId: string
      readonly pickup: PlaceRef
      readonly dropoff: PlaceRef
      readonly carType?: string
      readonly departAt?: string
    }
  | {
      readonly domain: 'travel'
      readonly providerId: string
      readonly segments: readonly TravelSegment[]
      readonly passengerIds: readonly string[]
      readonly seatPreference?: SeatPreference
      readonly classCode?: string
    }

/** Search input. A query is always scoped to exactly one domain. */
export type SearchQuery =
  | {
      readonly domain: 'food'
      /** Free-text dish, merchant, or category hint. */
      readonly text?: string
      readonly merchant?: string
      readonly category?: string
      /** Address used for availability and delivery estimates. */
      readonly addressId?: string
      readonly limit?: number
    }
  | {
      readonly domain: 'ride'
      readonly pickup: PlaceRef
      readonly dropoff: PlaceRef
      readonly departAt?: string
      readonly carType?: string
      readonly limit?: number
    }
  | {
      readonly domain: 'travel'
      readonly from: string
      readonly to: string
      readonly date: string
      readonly trainOrFlightNo?: string
      readonly passengerCount?: number
      readonly limit?: number
    }

/** One option attached to an offer. */
export interface OfferOption {
  readonly id: string
  readonly label: string
  readonly priceDelta?: Money
}

/**
 * A normalized search result. Informational `deepLink` values are allowed;
 * actionable checkout links are produced only by an approved commit.
 */
export interface Offer {
  readonly id: string
  readonly providerId: string
  readonly domain: Domain
  readonly title: string
  readonly merchant?: string
  readonly price: Money
  readonly fees?: Money
  readonly etaMinutes?: number
  readonly options?: readonly OfferOption[]
  /**
   * Informational provider link for this offer. Never a checkout or payment
   * link, and never opened automatically; the only actionable link is the
   * handoff produced by an approved commit.
   */
  readonly deepLink?: string
  readonly expiresAt?: string
}

/** One line of a quote breakdown. */
export interface QuoteLine {
  readonly label: string
  readonly amount: Money
}

/**
 * An immutable price quote. A changed price is a new quote, never a mutation
 * of this record.
 */
export interface Quote {
  readonly id: string
  readonly draftId: string
  readonly total: Money
  readonly breakdown: readonly QuoteLine[]
  readonly expiresAt: string
  /** Stable digest of the quoted draft payload and price. */
  readonly hash: string
  readonly providerQuoteRef?: string
}

/** A resolved address, built only for the duration of one connector call. */
export interface ResolvedAddress {
  readonly label: string
  readonly text: string
  readonly contactName: string
  readonly phone: string
  readonly lat?: number
  readonly lng?: number
}

/** A resolved passenger identity, built only for the duration of one connector call. */
export interface ResolvedPassenger {
  readonly label: string
  readonly fullName: string
  readonly identityType: string
  readonly identityNumber: string
}

/**
 * The execution-time draft handed to `quote` and `commit`. It carries raw PII
 * by design; it is never written to the session log and must not be retained
 * or logged by the connector.
 */
export interface ResolvedDraft {
  readonly payload: DraftPayload
  readonly addresses: Readonly<Record<string, ResolvedAddress>>
  readonly passengers: Readonly<Record<string, ResolvedPassenger>>
}

/** The approved input of one commit attempt. */
export interface CommitInput {
  readonly clientOrderId: string
  readonly draft: ResolvedDraft
  readonly quote: Quote
  readonly quoteHash: string
  readonly approvedAt: string
}

/** A link the user opens to finish payment in the provider's own surface. */
export interface Handoff {
  readonly url: string
  readonly expiresAt: string
  readonly instructions?: string
}

/** The outcome of one connector commit attempt. */
export interface CommitResult {
  readonly providerOrderId?: string
  readonly status: 'submitted' | 'handed_off' | 'confirmed' | 'unknown'
  readonly handoff?: Handoff
  readonly providerQuoteRef?: string
}

/** Address of one order at the provider. */
export interface ProviderOrderRef {
  readonly providerId: string
  readonly clientOrderId: string
  readonly providerOrderId?: string
}

/** Canonical status vocabulary for an order at the provider. */
export type ProviderOrderStatus =
  | 'submitted'
  | 'handed_off'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'refund_pending'
  | 'failed'
  | 'unknown'

/** One provider-side timeline entry, already redacted and truncated by the adapter. */
export interface ProviderTimelineEntry {
  readonly at: string
  readonly status: ProviderOrderStatus
  readonly message?: string
}

/** A provider status observation. */
export interface ProviderStatus {
  readonly providerOrderId?: string
  readonly status: ProviderOrderStatus
  readonly total?: Money
  readonly timeline?: readonly ProviderTimelineEntry[]
  readonly updatedAt: string
}

/** Refund progress reported by the provider. */
export type RefundStatus = 'pending' | 'completed' | 'failed'

/** The outcome of one connector cancellation attempt. */
export interface CancelResult {
  readonly status: 'cancelled' | 'refund_pending' | 'refunded' | 'failed'
  readonly fee?: Money
  readonly refund?: {
    readonly amount: Money
    readonly status: RefundStatus
  }
}

/**
 * Stable connector failure classifications. Only `unknown_outcome` triggers
 * reconciliation; every other code is a terminal answer to that attempt.
 */
export type ConnectorErrorCode =
  | 'auth_required'
  | 'account_unlinked'
  | 'quote_expired'
  | 'price_changed'
  | 'unavailable'
  | 'rate_limited'
  | 'rejected'
  | 'invalid_request'
  | 'unknown_outcome'

/** Typed connector failure. Adapters throw this instead of generic errors. */
export interface ConnectorError extends Error {
  readonly code: ConnectorErrorCode
  /** Provider-supplied diagnostic code, safe to log but not to show the model. */
  readonly providerCode?: string
  /** Suggested wait before a retry; the core still owns backoff and limits. */
  readonly retryAfterMs?: number
}

/** Minimal structured logger handed to a connector. */
export interface ConnectorLogger {
  debug(message: string, fields?: Readonly<Record<string, unknown>>): void
  info(message: string, fields?: Readonly<Record<string, unknown>>): void
  warn(message: string, fields?: Readonly<Record<string, unknown>>): void
  error(message: string, fields?: Readonly<Record<string, unknown>>): void
}

/** Resolves one credential reference for the duration of one call. */
export interface CredentialResolver {
  resolve(reference: CredentialRef): Promise<string>
}

/** Everything a connector may use for one invocation. */
export interface ConnectorContext {
  readonly signal: AbortSignal
  readonly logger: ConnectorLogger
  readonly credentials: CredentialResolver
  readonly account: Account | null
  /** Stable key for the one attempt this call belongs to. */
  readonly idempotencyKey: string
  readonly now: () => Date
}

/**
 * The v1 connector SPI. Optional methods must only be called when the matching
 * {@link Capabilities} flag is true; a missing capability is a typed refusal,
 * not a runtime error.
 */
export interface Connector {
  readonly id: string
  readonly domain: Domain
  readonly capabilities: Capabilities
  search?(query: SearchQuery, ctx: ConnectorContext): Promise<readonly Offer[]>
  quote?(draft: ResolvedDraft, ctx: ConnectorContext): Promise<Quote>
  commit?(input: CommitInput, ctx: ConnectorContext): Promise<CommitResult>
  status?(ref: ProviderOrderRef, ctx: ConnectorContext): Promise<ProviderStatus>
  cancel?(ref: ProviderOrderRef, ctx: ConnectorContext): Promise<CancelResult>
}
