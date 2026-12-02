/**
 * Deployment configuration shape for the bundle.
 *
 * The host validates this object before the plugin activates. Invalid
 * configuration fails load with an actionable message; approval is not
 * configurable in v1 and therefore has no key here.
 *
 * @module dsh-daily-life-core/config
 */

import type { FulfillmentMode } from 'dsh-daily-life-connector-kit'

/** One domain's provider selection. */
export interface ProviderConfig {
  readonly enabled: boolean
  /** Adapter id, for example `example-food`. */
  readonly adapter: string
  readonly mode: FulfillmentMode
}

/** Per-domain provider settings. */
export interface ProvidersConfig {
  readonly food: ProviderConfig
  readonly ride: ProviderConfig
  readonly travel: ProviderConfig
}

/** Spending, scope, and velocity limits. Amounts are integer minor units. */
export interface PolicyConfig {
  readonly currency: string
  readonly maxSingleOrder: number
  readonly dailyBudget: number
  readonly monthlyBudget: number
  /** Local time window, for example `07:00-23:00`. */
  readonly timeWindow: string
  readonly addressAllowlist: readonly string[]
  readonly allowedCategories: readonly string[]
  readonly velocityPerHour: number
}

/** Order tracking behavior. */
export interface MonitorConfig {
  readonly pollIntervalMs: number
  readonly maxTrackMinutes: number
}

/** Local data minimization and retention. */
export interface PrivacyConfig {
  readonly maskAddresses: boolean
  readonly retainOrdersDays: number
  readonly retainAuditDays: number
}

/** Handoff link safety. */
export interface HandoffConfig {
  /** URL schemes the core may put behind a handoff button. */
  readonly allowedSchemes: readonly string[]
}

/** The full validated configuration tree. */
export interface DailyLifeConfig {
  readonly providers: ProvidersConfig
  readonly policy: PolicyConfig
  readonly monitor: MonitorConfig
  readonly privacy: PrivacyConfig
  readonly handoff: HandoffConfig
}
