import { z } from 'zod'
import { draft } from './workload.ts'
import { optimize } from './optimizer.ts'

export const bands = ['Under $50', '$50–$999', '$1,000–$9,999', '$10,000+'] as const
export const strategyNames = {
  best: 'Best eligible model',
  split: 'Route 20%',
  keep: 'Keep current',
}
export function offer(savings: number) {
  if (savings > 1000) return 'call'
  if (savings < 50) return 'alert'
  return 'report'
}

const optionalText = z.string().trim().max(100).optional()
const lead = z.strictObject({
  email: z.string().trim().max(254).pipe(z.email()),
  company: optionalText,
  role: optionalText,
  spend: z.enum(bands).optional(),
  interest: z.enum(['report', 'call', 'alert']).default('report'),
})

const line = draft.shape.lines.element.strict().extend({
  requestsPerMonth: z.int().min(0).max(1_000_000_000_000),
  inputTokensPerRequest: z.int().min(0).max(1_000_000),
  outputTokensPerRequest: z.int().min(0).max(1_000_000),
})
export const submission = z.strictObject({
  form: draft.strict().extend({ lines: z.array(line).min(1).max(25) }),
  strategy: z.enum(['best', 'split', 'keep']),
  hitRate: z.int().min(0).max(100),
  lead: lead.optional(),
})
export type Lead = z.infer<typeof lead>
export type Snapshot = {
  form: z.infer<typeof draft>
  strategy: keyof typeof strategyNames
  hitRate: number
  report: NonNullable<ReturnType<typeof optimize>>
}

// Only these fields can go into a public snapshot. Ignore browser-calculated prices.
export function snapshot({ form, strategy, hitRate }: z.infer<typeof submission>): Snapshot {
  const report = optimize(form, strategy, hitRate)
  if (!report) throw new Error('Incomplete workload')
  return { form, strategy, hitRate, report }
}
