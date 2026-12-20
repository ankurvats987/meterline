import { z } from 'zod'
import { monthlyCost } from './cost.ts'
import { models, ratesFor } from './models.ts'

export const tasks = [
  'Chat',
  'Classification / extraction',
  'Summarisation',
  'Code generation',
  'RAG / Q&A',
  'Agentic / multi-step',
] as const
export const qualities = ['Must stay frontier', 'Good enough is fine', 'Cheapest that works'] as const

// Keep an empty field distinct from a deliberate zero while the user edits.
const count = z.number().int().nonnegative().or(z.literal(''))
const percent = z.number().min(0).max(100)
const line = z.object({
  id: z.number().int().positive(),
  model: z.string().refine((name) => models.some((m) => m.name === name)),
  task: z.enum(tasks),
  quality: z.enum(qualities),
  requestsPerMonth: count,
  inputTokensPerRequest: count,
  outputTokensPerRequest: count,
  prefix: percent,
  batch: percent,
  peak: z.boolean(),
})
export const draft = z.object({ lines: z.array(line).min(1), committed: z.boolean() })
export type Line = z.infer<typeof line>
export type Draft = z.infer<typeof draft>

export const example: Line = {
  id: 1,
  model: 'GPT-6.2 Sol',
  task: 'Chat',
  quality: 'Good enough is fine',
  requestsPerMonth: 40000,
  inputTokensPerRequest: 1500,
  outputTokensPerRequest: 300,
  prefix: 30,
  batch: 20,
  peak: false,
}

export function quote(workload: Line) {
  const { requestsPerMonth, inputTokensPerRequest, outputTokensPerRequest, batch } = workload
  const model = models.find((m) => m.name === workload.model)
  if (!model || requestsPerMonth === '' || inputTokensPerRequest === '' || outputTokensPerRequest === '')
    return null
  if (!Number.isFinite(batch) || batch < 0 || batch > 100) throw new RangeError('Invalid batch share')

  const rates = ratesFor(model, inputTokensPerRequest, workload.peak)
  const cost = monthlyCost({ requestsPerMonth, inputTokensPerRequest, outputTokensPerRequest }, rates)
  // DeepSeek publishes time-of-day prices, but no separate batch rate.
  const batchSavings = model.provider === 'DeepSeek' ? 0 : cost.total * (batch / 100) * 0.5
  return { ...cost, batchSavings }
}

export function estimate({ lines, committed }: Draft) {
  let input = 0
  let output = 0
  let batch = 0
  for (const workload of lines) {
    const bill = quote(workload)
    if (!bill) return null
    input += bill.inputCost
    output += bill.outputCost
    batch += bill.batchSavings
  }
  const current = input + output
  const afterBatch = current - batch
  const capacity = committed ? afterBatch * 0.2 : 0
  return {
    input,
    output,
    current,
    batch,
    capacity,
    monthly: afterBatch - capacity,
    annualSavings: (batch + capacity) * 12,
  }
}
