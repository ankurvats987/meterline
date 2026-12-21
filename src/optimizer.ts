import { type Model, models, ratesFor } from './models.ts'
import { smallModels, tier } from './tiers.ts'
import { type Draft, type Line, quote } from './workload.ts'

export type Strategy = 'best' | 'split' | 'keep'
const requiredTier = { 'Must stay frontier': 3, 'Good enough is fine': 2, 'Cheapest that works': 1 }

// Rates for reads and writes in USD per million input tokens.
export function cacheTerms(model: Model, tokens: number, peak: boolean) {
  const input = ratesFor(model, tokens, peak).inputPerMillion
  const common = { write: input, block: 1, min: 1 }
  switch (model.provider) {
    case 'OpenAI':
      return {
        ...common,
        min: 1024,
        write: input * 1.25,
        read: input * (model.name === 'GPT-6 Luna' ? 0.1 : 0.05),
      }
    case 'Anthropic': {
      const fraction =
        model.name === 'Claude Fable 5.2' ? 0.025 : model.name === 'Claude Haiku 5.5' ? 0.1 : 0.05
      return { ...common, min: 512, write: input * 1.25, read: input * fraction }
    }
    case 'Google':
      return {
        ...common,
        min: 4096,
        read: input * (model.name === 'Gemini 3.5 Flash-Lite' ? 0.1 : 0.05),
      }
    case 'DeepSeek':
      return { ...common, read: (model.name === 'DeepSeek V4 Pro' ? 0.022 : 0.003) * (peak ? 2 : 1) }
    case 'Groq':
      return model.name.startsWith('GPT OSS') ? { ...common, read: input / 2 } : null
    case 'Mistral': {
      const reads: Record<string, number> = {
        'Mistral Large 4': 0.07,
        'Mistral 5 Flash': 0.025,
        'Mistral 5 Nano': 0.0125,
      }
      return reads[model.name] ? { ...common, min: 64, block: 64, read: reads[model.name] } : null
    }
  }
}

function price(line: Line, model: Model, count: number, hitRate: number) {
  const peak = model.provider === 'DeepSeek' && !line.model.startsWith('DeepSeek') ? true : line.peak
  const cost = quote({ ...line, peak, model: model.name, requestsPerMonth: count })
  if (!cost) throw new Error('Incomplete workload')
  const tokens = Number(line.inputTokensPerRequest)
  const terms = cacheTerms(model, tokens, peak)
  const prefix = Math.floor((tokens * line.prefix) / 100)
  // Batch and cache apply to disjoint requests. Each model needs its own cold start.
  const live = model.provider === 'DeepSeek' ? count : count * (1 - line.batch / 100)
  const warmup = model.provider === 'DeepSeek' ? 2 : 1
  let cache = 0
  let note = 'No shared prefix'
  if (!terms) note = 'No published cache rate'
  else if (live <= warmup) note = 'Too few live requests'
  else if (prefix && prefix < terms.min) note = `Prefix below ${terms.min} tokens`
  else if (prefix >= terms.min) {
    const reusable = Math.floor(prefix / terms.block) * terms.block
    const reads = ((live - warmup) * hitRate) / 100
    const writes = live - reads
    const base = ratesFor(model, tokens, peak).inputPerMillion
    const net = reads * (base - terms.read) - writes * (terms.write - base)
    cache = Math.max(0, (net * reusable) / 1_000_000)
    note = cache > 0 ? `${reusable.toLocaleString('en-US')} reusable tokens` : 'No net cache benefit'
  }
  return {
    name: model.name,
    provider: model.provider,
    tier: tier(model.name, line.task),
    list: cost.total,
    cache,
    batch: cost.batchSavings,
    note,
    monthly: cost.total - cost.batchSavings - cache,
  }
}

function fits(model: Model, input: number, output: number) {
  // Conservative screening limits for alternatives, not provider context guarantees.
  if (model.provider === 'Groq' || model.name === 'Ministral 3B') {
    return input + output <= 128000 && output <= 16000
  }
  return input + output <= 1000000 && output <= 64000
}

function compare(line: Line, strategy: Strategy, hitRate: number, committed: boolean) {
  const source = models.find((m) => m.name === line.model)
  const { requestsPerMonth: count, inputTokensPerRequest: input, outputTokensPerRequest: output } = line
  if (!source || count === '' || input === '' || output === '') return null
  const current = price(line, source, count, hitRate)
  const minimum = requiredTier[line.quality]
  const eligible = models.filter((m) => tier(m.name, line.task) >= minimum && fits(m, input, output))
  const options = eligible
    .map((m) => price(line, m, count, hitRate))
    .sort((a, b) => a.monthly - b.monthly || b.tier - a.tier)
  const best = options[0]
  let selected = current
  let routed = 0
  let target = ''
  const meets = current.tier >= minimum && fits(source, input, output)
  if (strategy === 'best' && best && best.monthly < current.monthly - 1e-9) selected = best

  // A partial migration is a separate scenario. Never add it to a full replacement.
  const easy = Math.floor(count * 0.2)
  if (strategy === 'split' && meets && easy > 0) {
    const retained = price(line, source, count - easy, hitRate)
    const smaller = eligible
      .filter((m) => smallModels.has(m.name) && m.name !== source.name)
      .map((m) => price(line, m, easy, hitRate))
      .sort((a, b) => a.monthly - b.monthly)[0]
    if (smaller && retained.monthly + smaller.monthly < current.monthly - 1e-9) {
      selected = {
        ...current,
        list: retained.list + smaller.list,
        cache: retained.cache + smaller.cache,
        batch: retained.batch + smaller.batch,
        monthly: retained.monthly + smaller.monthly,
      }
      target = smaller.name
      routed = easy
    }
  }
  const modelChange = current.list - selected.list
  const capacity = committed ? selected.monthly * 0.2 : 0
  const monthly = selected.monthly - capacity
  return {
    current,
    selected,
    minimum,
    options: options.slice(0, 3),
    target,
    routed,
    warning: !meets && selected === current,
    monthly,
    saved: current.list - monthly,
    levers: {
      model: routed ? 0 : modelChange,
      routing: routed ? modelChange : 0,
      batch: selected.batch,
      cache: selected.cache,
      capacity,
    },
  }
}

export function optimize(form: Draft, strategy: Strategy = 'best', hitRate = 75) {
  if (!Number.isFinite(hitRate) || hitRate < 0 || hitRate > 100) throw new RangeError('Invalid hit rate')
  let current = 0
  let monthly = 0
  const levers = { model: 0, routing: 0, batch: 0, cache: 0, capacity: 0 }
  const rows = []
  for (const line of form.lines) {
    const row = compare(line, strategy, hitRate, form.committed)
    if (!row) return null
    current += row.current.list
    monthly += row.monthly
    for (const key of Object.keys(levers) as (keyof typeof levers)[]) levers[key] += row.levers[key]
    rows.push(row)
  }
  const savings = current - monthly
  return { current, monthly, savings, annual: savings * 12, levers, rows }
}
