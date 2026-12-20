# Pricing sources

Standard USD rates for text, per million tokens. The baseline assumes no cache hits, no regional surcharge and no negotiated discount. Where the rate depends on input length, each line assumes all requests use the entered average. Split mixed traffic into separate lines.

## OpenAI

- GPT-6.3 Astra (up to 272,000 input tokens): input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- GPT-6.3 Astra (over 272,000 input tokens): input $16 / output $60 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- GPT-6.2 Sol (up to 272,000 input tokens): input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- GPT-6.2 Sol (over 272,000 input tokens): input $4 / output $15 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- GPT-6.1 Terra (up to 272,000 input tokens): input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- GPT-6.1 Terra (over 272,000 input tokens): input $2 / output $7.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- GPT-6 Luna (up to 272,000 input tokens): input $0.1 / output $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- GPT-6 Luna (over 272,000 input tokens): input $0.2 / output $0.75 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-20
- Batch: 50% off input and output on the eligible share — https://developers.openai.com/api/docs/pricing — checked 2026-12-20

## Anthropic

- Claude Fable 5.2: input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Claude Opus 5.5: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Claude Sonnet 5.5: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Claude Haiku 5.5 (up to 100,000 input tokens): input $0.1 / output $0.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Claude Haiku 5.5 (over 100,000 input tokens): input $0.5 / output $2.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20
- Batch: 50% off input and output on the eligible share — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-20

## Google

- Gemini Carbon: input $4 / output $20 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-20
- Gemini Neon: input $3 / output $15 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-20
- Gemini Helium: input $1.5 / output $7.5 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-20
- Gemini 3.5 Flash-Lite: input $0.3 / output $2.5 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-20
- Batch: 50% off input and output on the eligible share — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-20

## Mistral

- Mistral Large 4: input $0.7 / output $2.1 per 1M tokens — https://docs.mistral.ai/inference/pricing?currency=usd — checked 2026-12-20
- Mistral 5 Flash: input $0.21 / output $0.6 per 1M tokens — https://docs.mistral.ai/inference/pricing?currency=usd — checked 2026-12-20
- Mistral 5 Nano: input $0.105 / output $0.3 per 1M tokens — https://docs.mistral.ai/inference/pricing?currency=usd — checked 2026-12-20
- Ministral 3B: input $0.1 / output $0.1 per 1M tokens — https://docs.mistral.ai/inference/pricing?currency=usd — checked 2026-12-20
- Batch: 50% off input and output on the eligible share — https://mistral.ai/pricing/ — checked 2026-12-20

## DeepSeek

- DeepSeek V4 Pro (off-peak): input $0.66 / output $1.98 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-20
- DeepSeek V4 Pro (peak): input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-20
- DeepSeek V4.1 Flash (off-peak): input $0.15 / output $0.6 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-20
- DeepSeek V4.1 Flash (peak): input $0.3 / output $1.2 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-20

Peak times are 01:00–04:00 and 06:00–10:00 UTC on weekdays excluding Chinese public holidays. Use two lines for traffic in both periods. The two current IDs are deepseek-v4-pro and deepseek-flash. The older Flash aliases resolve to the same model. No batch discount is assumed.

## Groq

- GPT OSS 120B: input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-20
- Qwen3.8 27B: input $0.8 / output $4 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-20
- GPT OSS 20B: input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-20
- Batch: 50% off input and output on the eligible share — https://console.groq.com/docs/batch — checked 2026-12-20

Qwen3.8 27B is in preview. GPT OSS 120B and 20B are hosted open-weight models.

## Meterline

The fictional 20% commitment comes from the assignment brief, page 3. This scenario applies it to remaining spend after batching. The batch share is assumed to have the same average input and output sizes as the rest of its line. Cache discounts are excluded.
