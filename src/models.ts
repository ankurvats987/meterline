// Standard text prices in USD per million tokens. See PRICING_SOURCES.md.
export const sources = {
  OpenAI: 'https://developers.openai.com/api/docs/pricing',
  Anthropic: 'https://platform.claude.com/docs/en/about-claude/pricing',
  Google: 'https://ai.google.dev/gemini-api/docs/pricing',
  Mistral: 'https://docs.mistral.ai/inference/pricing?currency=usd',
  DeepSeek: 'https://api-docs.deepseek.com/quick_start/pricing/',
  Groq: 'https://console.groq.com/docs/models',
}

export type Model = {
  provider: keyof typeof sources
  name: string
  inputPerMillion: number
  outputPerMillion: number
  long?: { above: number, inputPerMillion: number, outputPerMillion: number }
}

export const models: Model[] = [
  { provider: 'OpenAI', name: 'GPT-6.3 Astra', inputPerMillion: 8, outputPerMillion: 40,
    long: { above: 272000, inputPerMillion: 16, outputPerMillion: 60 } },
  { provider: 'OpenAI', name: 'GPT-6.2 Sol', inputPerMillion: 2, outputPerMillion: 10,
    long: { above: 272000, inputPerMillion: 4, outputPerMillion: 15 } },
  { provider: 'OpenAI', name: 'GPT-6.1 Terra', inputPerMillion: 1, outputPerMillion: 5,
    long: { above: 272000, inputPerMillion: 2, outputPerMillion: 7.5 } },
  { provider: 'OpenAI', name: 'GPT-6 Luna', inputPerMillion: 0.1, outputPerMillion: 0.5,
    long: { above: 272000, inputPerMillion: 0.2, outputPerMillion: 0.75 } },

  { provider: 'Anthropic', name: 'Claude Fable 5.2', inputPerMillion: 8, outputPerMillion: 40 },
  { provider: 'Anthropic', name: 'Claude Opus 5.5', inputPerMillion: 4, outputPerMillion: 20 },
  { provider: 'Anthropic', name: 'Claude Sonnet 5.5', inputPerMillion: 2, outputPerMillion: 10 },
  { provider: 'Anthropic', name: 'Claude Haiku 5.5', inputPerMillion: 0.1, outputPerMillion: 0.5,
    long: { above: 100000, inputPerMillion: 0.5, outputPerMillion: 2.5 } },

  { provider: 'Google', name: 'Gemini Carbon', inputPerMillion: 4, outputPerMillion: 20 },
  { provider: 'Google', name: 'Gemini Neon', inputPerMillion: 3, outputPerMillion: 15 },
  { provider: 'Google', name: 'Gemini Helium', inputPerMillion: 1.5, outputPerMillion: 7.5 },
  { provider: 'Google', name: 'Gemini 3.5 Flash-Lite', inputPerMillion: 0.3, outputPerMillion: 2.5 },

  { provider: 'Mistral', name: 'Mistral Large 4', inputPerMillion: 0.7, outputPerMillion: 2.1 },
  { provider: 'Mistral', name: 'Mistral 5 Flash', inputPerMillion: 0.21, outputPerMillion: 0.6 },
  { provider: 'Mistral', name: 'Mistral 5 Nano', inputPerMillion: 0.105, outputPerMillion: 0.3 },
  { provider: 'Mistral', name: 'Ministral 3B', inputPerMillion: 0.1, outputPerMillion: 0.1 },

  { provider: 'DeepSeek', name: 'DeepSeek V4 Pro', inputPerMillion: 0.66, outputPerMillion: 1.98 },
  { provider: 'DeepSeek', name: 'DeepSeek V4.1 Flash', inputPerMillion: 0.15, outputPerMillion: 0.6 },

  { provider: 'Groq', name: 'GPT OSS 120B', inputPerMillion: 0.33, outputPerMillion: 0.71 },
  { provider: 'Groq', name: 'Qwen3.8 27B', inputPerMillion: 0.8, outputPerMillion: 4 },
  { provider: 'Groq', name: 'GPT OSS 20B', inputPerMillion: 0.17, outputPerMillion: 0.36 },
]

export function ratesFor(model: Model, inputTokens: number, peak: boolean) {
  if (model.long && inputTokens > model.long.above) return model.long
  if (model.provider === 'DeepSeek' && peak) {
    return { inputPerMillion: model.inputPerMillion * 2, outputPerMillion: model.outputPerMillion * 2 }
  }
  return model
}
