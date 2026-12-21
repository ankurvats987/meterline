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

The fictional 20% commitment comes from the assignment brief, page 3. This scenario applies it to remaining spend after all other savings. The batch share is assumed to have the same average input and output sizes as the rest of its line. The editor excludes caching. The comparison includes it.

## Prompt caching

A write below is the total price of a miss on the reusable prefix. Where caching is automatic and there is no separate write fee, this is the ordinary input price. Rates are USD per million prefix tokens.

- GPT-6.3 Astra (up to 272,000 input tokens): write $10 / read $0.4 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-6.3 Astra (over 272,000 input tokens): write $20 / read $0.8 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-6.2 Sol (up to 272,000 input tokens): write $2.5 / read $0.1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-6.2 Sol (over 272,000 input tokens): write $5 / read $0.2 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-6.1 Terra (up to 272,000 input tokens): write $1.25 / read $0.05 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-6.1 Terra (over 272,000 input tokens): write $2.5 / read $0.1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-6 Luna (up to 272,000 input tokens): write $0.125 / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- GPT-6 Luna (over 272,000 input tokens): write $0.25 / read $0.02 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-21
- Claude Fable 5.2: write $10 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Claude Opus 5.5: write $5 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Claude Sonnet 5.5: write $2.5 / read $0.1 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Claude Haiku 5.5 (up to 100,000 input tokens): write $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Claude Haiku 5.5 (over 100,000 input tokens): write $0.625 / read $0.05 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-21
- Gemini Carbon: write $4 / read $0.2 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-21
- Gemini Neon: write $3 / read $0.15 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-21
- Gemini Helium: write $1.5 / read $0.075 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-21
- Gemini 3.5 Flash-Lite: write $0.3 / read $0.03 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-21
- Mistral Large 4: write $0.7 / read $0.07 per 1M tokens — https://docs.mistral.ai/inference/pricing?currency=usd — checked 2026-12-21
- Mistral 5 Flash: write $0.21 / read $0.025 per 1M tokens — https://docs.mistral.ai/inference/pricing?currency=usd — checked 2026-12-21
- Mistral 5 Nano: write $0.105 / read $0.0125 per 1M tokens — https://docs.mistral.ai/inference/pricing?currency=usd — checked 2026-12-21
- DeepSeek V4 Pro (off-peak): write $0.66 / read $0.022 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-21
- DeepSeek V4 Pro (peak): write $1.32 / read $0.044 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-21
- DeepSeek V4.1 Flash (off-peak): write $0.15 / read $0.003 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-21
- DeepSeek V4.1 Flash (peak): write $0.3 / read $0.006 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-21
- GPT OSS 120B: write $0.33 / read $0.165 per 1M tokens — https://console.groq.com/docs/prompt-caching — checked 2026-12-21
- GPT OSS 20B: write $0.17 / read $0.085 per 1M tokens — https://console.groq.com/docs/prompt-caching — checked 2026-12-21

### How much of the prefix counts?

I start with a cold cache on each model in each workload. After warm-up the slider controls the expected hit rate. I use 75% as an example. A shared prefix is an upper bound on reusable tokens. Expiry, traffic distribution and exact prefix matches affect actual hits.

- [OpenAI](https://developers.openai.com/api/docs/guides/prompt-caching) uses a 1,024-token minimum and the 30-minute write price.
- [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) uses 512 tokens and the five-minute write price.
- [Google](https://ai.google.dev/gemini-api/docs/caching) uses implicit caching. I assume a 4,096-token minimum across this shortlist, including Flash-Lite where the minimum is an estimate.
- [Mistral](https://docs.mistral.ai/inference/conversations/advanced/prompt-caching) counts whole 64-token blocks. I skip Ministral 3B because the pricing table doesn't list a read rate.
- [DeepSeek](https://api-docs.deepseek.com/guides/kv_cache/) gets two cold requests to allow for repeated-prefix detection. I assume no additional minimum. Migrations from another provider use peak pricing.
- [Groq](https://console.groq.com/docs/prompt-caching) gets a 50% read discount only for the two GPT OSS models. I assume no minimum and skip Qwen.

For each non-batch group, expected reads equal the requests after warm-up times the hit rate. Every other request is a miss. I subtract write premiums from read savings and skip caching if the gain is zero or negative. The rest of the input and all output stay at standard rates. A 100% batch workload gets no cache discount unless the provider has no batch API.
