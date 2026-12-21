import { z } from 'zod'
import { models, sources } from './models.ts'
import { draft, type Line, qualities, tasks } from './workload.ts'

export const maxLength = 2000
export const requestBody = z.strictObject({ description: z.string().trim().min(1).max(maxLength) })
const tokens = z.number().int().min(0).max(1_000_000).nullable()
const share = z.number().int().min(0).max(100).nullable()
const extracted = z.strictObject({
  provider: z.enum(Object.keys(sources)).nullable(),
  model: z.enum(models.map((m) => m.name)).nullable(),
  requestsPerMonth: z.number().int().min(0).max(1_000_000_000_000).nullable(),
  inputTokensPerRequest: tokens,
  outputTokensPerRequest: tokens,
  task: z.enum(tasks).nullable(),
  quality: z.enum(qualities).nullable(),
  prefix: share,
  batch: share,
  peak: z.boolean().nullable(),
})
export const extraction = z.strictObject({ lines: z.array(extracted).max(5) })
export const fieldLabels = {
  provider: 'Provider',
  model: 'Model',
  requestsPerMonth: 'Requests / month',
  inputTokensPerRequest: 'Avg. input tokens',
  outputTokensPerRequest: 'Avg. output tokens',
  task: 'Task type',
  quality: 'Quality requirement',
  prefix: 'Repeated prefix',
  batch: 'Can wait 24 hours',
  peak: 'Peak pricing',
}
type Field = keyof typeof fieldLabels
export type Review = { line: Line; inferred: Field[] }

export function toReview(data: unknown): Review[] {
  const { lines } = extraction.parse(data)
  if (!lines.length) throw new Error('No workload found')
  return lines.map((item, index) => {
    if (Object.values(item).every((value) => value === null)) throw new Error('Empty workload')
    const model = item.model
      ? models.find((m) => m.name === item.model)
      : (models.find((m) => m.provider === item.provider) ??
        models.find((m) => m.name === 'GPT-6.2 Sol'))
    if (!model || (item.provider && model.provider !== item.provider)) throw new Error('Model mismatch')
    if (item.peak && model.provider !== 'DeepSeek') throw new Error('Unexpected peak pricing')
    const inferred = (Object.keys(fieldLabels) as Field[]).filter(
      (key) => item[key] === null && (key !== 'peak' || model.provider === 'DeepSeek'),
    )
    const task = item.task ?? 'Chat'
    const tagging = task === 'Classification / extraction'
    const line: Line = {
      id: index + 1,
      model: model.name,
      task,
      quality: item.quality ?? 'Good enough is fine',
      requestsPerMonth: item.requestsPerMonth ?? '',
      inputTokensPerRequest: item.inputTokensPerRequest ?? (tagging ? 500 : 1000),
      outputTokensPerRequest: item.outputTokensPerRequest ?? (tagging ? 30 : 250),
      prefix: item.prefix ?? 0,
      batch: item.batch ?? 0,
      peak: item.peak ?? false,
    }
    draft.parse({ lines: [line], committed: false })
    return { line, inferred }
  })
}
