/**
 * Durable session events and plugin-owned message sources.
 *
 * Importing this module applies the declarations below. Events are the
 * replayable, model-visible record of order changes; they contain ids, status,
 * and a redacted summary, never raw PII.
 *
 * @module dsh-daily-life-core/events
 */

import type { ContextFormed } from '@deepseek-ai/dsh-llm'
import type { Domain, Money } from 'dsh-daily-life-connector-kit'
import type { OrderStatus } from './types.ts'

declare module '@deepseek-ai/dsh-session' {
  interface SessionEventMap {
    /**
     * One order changed state or became actionable. Exactly one event is
     * appended per persisted transition.
     */
    'daily-life/order-changed': {
      readonly orderId: string
      readonly domain: Domain
      readonly status: OrderStatus
      readonly summary: string
      readonly total?: Money
      readonly at: string
    }
  }
}

declare module '@deepseek-ai/dsh-llm' {
  interface MessageSourceMap {
    /** Follow-up produced by the order monitor, distinct from user input. */
    'daily-life': {
      readonly kind: 'daily-life'
    } & ContextFormed
  }
}

export {}
