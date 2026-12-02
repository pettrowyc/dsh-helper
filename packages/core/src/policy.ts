/**
 * Deployment policy shape and the pure evaluation contract.
 *
 * The policy engine is deliberately pure: it reads a snapshot of intent,
 * quote, usage, and configuration, and returns a decision. It never performs
 * I/O, never calls approval, and never mutates the draft.
 *
 * @module dsh-daily-life-core/policy
 */

import type { DraftPayload, Money, Quote } from 'dsh-daily-life-connector-kit'
import type { PolicyConfig } from './config.ts'
import type { DraftIntent, ProviderSummary } from './types.ts'

/** When the engine is evaluating. Prepare is advisory; commit is authoritative. */
export type PolicyPhase = 'prepare' | 'commit'

/** Stable identifiers for the rules a denial can cite. */
export type PolicyRuleId =
  | 'domain_disabled'
  | 'provider_unavailable'
  | 'account_unlinked'
  | 'max_single_order'
  | 'daily_budget'
  | 'monthly_budget'
  | 'time_window'
  | 'address_not_allowed'
  | 'category_not_allowed'
  | 'quote_expired'
  | 'quote_mismatch'
  | 'velocity'
  | 'approval_required'

/** Rolling usage counters used by budget and velocity rules. */
export interface BudgetUsage {
  readonly spentToday: Money
  readonly spentThisMonth: Money
  readonly commitsLastHour: number
}

/** One evaluation input. The caller resolves references and usage before calling. */
export interface PolicyInput {
  readonly phase: PolicyPhase
  /** The intent at prepare time, or the frozen payload at commit time. */
  readonly intent: DraftIntent | DraftPayload
  readonly provider: ProviderSummary
  /** Present from `prepare` onward; absent while only checking feasibility. */
  readonly quote?: Quote
  readonly usage: BudgetUsage
  readonly config: PolicyConfig
  readonly now: Date
}

/** What the engine decided. `needs_approval` is reserved for future policy-selected approval; v1 commit always asks. */
export type PolicyDecision =
  | { readonly verdict: 'allow' }
  | { readonly verdict: 'needs_approval'; readonly reason: string }
  | {
      readonly verdict: 'deny'
      readonly rule: PolicyRuleId
      /** User-actionable explanation, safe to render verbatim. */
      readonly message: string
    }

/** Pure policy evaluation over one configured snapshot. */
export interface PolicyEngine {
  evaluate(input: PolicyInput): PolicyDecision
}
