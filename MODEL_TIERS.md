# How I picked model tiers

I used model cards and the providers' task descriptions to shortlist models. The ratings below are my judgment. I haven't benchmarked these models on the user's data. Ranking by price alone would send most requests to a tiny model, even for multi-step coding.

- **1 · Economy** is for narrow prompts where you can check the answer cheaply.
- **2 · Standard** is my starting point for general work with some ambiguity.
- **3 · Frontier** is my shortlist for the most demanding work in a column.

“Cheapest that works” allows all three. “Good enough is fine” requires at least 2. “Must stay frontier” requires 3. The report ranks eligible models by monthly spend after batch and cache savings. A tie goes to the higher tier. When keeping the current model would violate a requirement, the report flags it. It never counts a more expensive upgrade as savings.

| Model | Chat | Extraction | Summary | Code | RAG | Agent | Evidence |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| GPT-6.3 Astra | 3 | 3 | 3 | 3 | 3 | 3 | [OpenAI](#openai) |
| GPT-6.2 Sol | 3 | 3 | 3 | 2 | 3 | 2 | [OpenAI](#openai) |
| GPT-6.1 Terra | 2 | 2 | 2 | 2 | 2 | 2 | [OpenAI](#openai) |
| GPT-6 Luna | 1 | 2 | 1 | 1 | 1 | 1 | [OpenAI](#openai) |
| Claude Fable 5.2 | 3 | 3 | 3 | 3 | 3 | 3 | [Anthropic](#anthropic) |
| Claude Opus 5.5 | 3 | 3 | 3 | 3 | 3 | 3 | [Anthropic](#anthropic) |
| Claude Sonnet 5.5 | 2 | 3 | 2 | 2 | 2 | 2 | [Anthropic](#anthropic) |
| Claude Haiku 5.5 | 1 | 2 | 1 | 1 | 1 | 1 | [Anthropic](#anthropic) |
| Gemini Carbon | 3 | 3 | 3 | 3 | 3 | 3 | [Google](#google) |
| Gemini Neon | 3 | 3 | 3 | 3 | 3 | 2 | [Google](#google) |
| Gemini Helium | 2 | 2 | 2 | 2 | 2 | 2 | [Google](#google) |
| Gemini 3.5 Flash-Lite | 1 | 2 | 1 | 1 | 1 | 1 | [Google](#google) |
| Mistral Large 4 | 2 | 2 | 2 | 2 | 2 | 2 | [Mistral](#mistral) |
| Mistral 5 Flash | 2 | 2 | 2 | 2 | 2 | 2 | [Mistral](#mistral) |
| Mistral 5 Nano | 1 | 2 | 1 | 2 | 1 | 2 | [Mistral](#mistral) |
| Ministral 3B | 1 | 1 | 1 | 1 | 1 | 1 | [Mistral](#mistral) |
| DeepSeek V4 Pro | 2 | 2 | 2 | 3 | 2 | 2 | [DeepSeek](#deepseek) |
| DeepSeek V4.1 Flash | 2 | 2 | 2 | 2 | 2 | 2 | [DeepSeek](#deepseek) |
| GPT OSS 120B | 2 | 2 | 2 | 2 | 2 | 2 | [Groq](#groq) |
| Qwen3.8 27B | 2 | 2 | 2 | 2 | 2 | 2 | [Groq](#groq) |
| GPT OSS 20B | 1 | 2 | 1 | 1 | 1 | 1 | [Groq](#groq) |

## OpenAI

The [model guide](https://developers.openai.com/api/docs/models) puts Astra on difficult coding and reasoning tasks. I kept Sol in the top tier for text and retrieval, but I'd test it before moving long agent runs or code generation from Astra. Terra is the general-purpose option. [Luna](https://developers.openai.com/api/docs/models/gpt-6-luna) gets a bump for extraction because a fixed schema narrows the task.

## Anthropic

[Claude's model descriptions](https://platform.claude.com/docs/en/about-claude/pricing) highlight long-running reasoning for Fable and coding and knowledge work for Opus. Both are top picks here. I gave Sonnet a 3 on bounded extraction and a 2 elsewhere. Haiku's stated focus on classification and extraction is why it clears the standard bar in that column.

## Google

I used [Google's model guide](https://ai.google.dev/gemini-api/docs/models). Carbon makes the full frontier shortlist. I would want tool-use evaluations before treating Neon the same on long chains. Helium sits in the middle across tasks. Flash-Lite is a throughput choice for labels and short structured records.

## Mistral

The [catalogue](https://docs.mistral.ai/models) puts Large 4 in my general-purpose group and Ministral 3B in the small-model group. The [Flash and Nano preview](https://docs.mistral.ai/resources/release-notes/2026-12-17-mistral-5-nano-and-flash-public-preview) highlights coding and agent use. I'd trial Nano on short tool calls, extraction and code, and start with Flash for broader prompts. Both are previews.

## DeepSeek

I gave [V4 Pro](https://api-docs.deepseek.com/news/news260813/) a 3 for code based on its coding focus. I kept the other columns at 2. [V4.1 Flash](https://api-docs.deepseek.com/news/news260910/) is a general candidate for an efficiency trial. I'd check multi-step results separately before promoting it.

## Groq

I used the [GPT OSS release](https://openai.com/index/introducing-gpt-oss/) for both sizes and the [Qwen model card](https://huggingface.co/Qwen/Qwen3.8-27B) for the third option. I kept 120B and Qwen at 2 for general tasks. I'd use 20B for bounded extraction before open-ended work. The provider in the app is the [inference host](https://console.groq.com/docs/models).

## What to test before switching

The split uses the smaller or faster options in `src/tiers.ts`. One in five requests is a pilot assumption that keeps 80% on the original model. It doesn't tell us which requests are easy. For support, I'd start with single-intent tickets and compare escalation rates and wrong answers on a labelled sample. If that bucket is smaller than 20%, the estimate is optimistic. The split requires both models to clear the quality bar.

I screen alternatives above 1M combined tokens or 64k output, with a lower cutoff of 128k combined and 16k output for Groq and Ministral 3B. These are rough filters. Verify the target endpoint's actual limits, availability, privacy requirements and latency before migrating. Prices assume the same token counts on each model.
