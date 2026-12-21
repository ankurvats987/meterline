import type { Line } from './workload.ts'
import { tasks } from './workload.ts'

// Columns follow the task dropdown. Evidence and judgment calls are in MODEL_TIERS.md.
// 1 = economy, 2 = standard, 3 = frontier.
export const tiers: Record<string, number[]> = {
  //                     chat, extract, summary, code, RAG, agent
  'GPT-6.3 Astra':         [3, 3, 3, 3, 3, 3],
  'GPT-6.2 Sol':           [3, 3, 3, 2, 3, 2],
  'GPT-6.1 Terra':         [2, 2, 2, 2, 2, 2],
  'GPT-6 Luna':            [1, 2, 1, 1, 1, 1],
  'Claude Fable 5.2':      [3, 3, 3, 3, 3, 3],
  'Claude Opus 5.5':       [3, 3, 3, 3, 3, 3],
  'Claude Sonnet 5.5':     [2, 3, 2, 2, 2, 2],
  'Claude Haiku 5.5':      [1, 2, 1, 1, 1, 1],
  'Gemini Carbon':         [3, 3, 3, 3, 3, 3],
  'Gemini Neon':           [3, 3, 3, 3, 3, 2],
  'Gemini Helium':         [2, 2, 2, 2, 2, 2],
  'Gemini 3.5 Flash-Lite': [1, 2, 1, 1, 1, 1],
  'Mistral Large 4':       [2, 2, 2, 2, 2, 2],
  'Mistral 5 Flash':       [2, 2, 2, 2, 2, 2],
  'Mistral 5 Nano':        [1, 2, 1, 2, 1, 2],
  'Ministral 3B':          [1, 1, 1, 1, 1, 1],
  'DeepSeek V4 Pro':       [2, 2, 2, 3, 2, 2],
  'DeepSeek V4.1 Flash':   [2, 2, 2, 2, 2, 2],
  'GPT OSS 120B':          [2, 2, 2, 2, 2, 2],
  'Qwen3.8 27B':           [2, 2, 2, 2, 2, 2],
  'GPT OSS 20B':           [1, 2, 1, 1, 1, 1],
}

export function tier(name: string, task: Line['task']) {
  return tiers[name][tasks.indexOf(task)]
}

export const tierNames = ['Unrated', 'Economy', 'Standard', 'Frontier']

export const smallModels = new Set([
  'GPT-6 Luna', 'Claude Haiku 5.5', 'Gemini 3.5 Flash-Lite', 'Mistral 5 Nano',
  'Ministral 3B', 'GPT OSS 20B', 'DeepSeek V4.1 Flash',
])
