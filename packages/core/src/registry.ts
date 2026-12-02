/**
 * Connector registry contract.
 *
 * The registry is owned by the core. It resolves adapters by
 * `(domain, providerId)`, exposes capability discovery, and tracks provider
 * health. Registration is idempotent per key; a duplicate key fails the
 * registering plugin, never the whole host.
 *
 * @module dsh-daily-life-core/registry
 */

import type { Connector, ConnectorError, Domain } from 'dsh-daily-life-connector-kit'

/** Coarse provider health used by selection and the commit gate. */
export type ProviderHealthState = 'healthy' | 'degraded' | 'open'

/** Health snapshot for one provider. */
export interface ProviderHealth {
  readonly state: ProviderHealthState
  readonly consecutiveFailures: number
  /** ISO 8601 instant before which the circuit stays open. */
  readonly retryAfter?: string
}

/** The core's view of every configured adapter. */
export interface ConnectorRegistry {
  /**
   * Register one connector. The returned disposer unregisters it.
   * Throws when `(domain, providerId)` is already registered.
   */
  register(connector: Connector): () => void

  /** Look up one exact connector. */
  get(domain: Domain, providerId: string): Connector | undefined

  /**
   * Ordered candidates for one search or prepare. An explicit `providerId`
   * narrows the list to that provider; otherwise the registry applies user
   * preference, tier, and health ordering. Quote-derived price and ETA
   * ordering belongs to the service, which owns the quotes.
   */
  candidates(domain: Domain, providerId?: string): readonly Connector[]

  /** Current health snapshot; `healthy` for an unknown provider. */
  health(providerId: string): ProviderHealth

  /** Record one successful provider call. */
  recordSuccess(providerId: string): void

  /** Record one classified failure and update the circuit. */
  recordFailure(providerId: string, error: ConnectorError): void
}
