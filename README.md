# TokenTab

TokenTab helps developers estimate their monthly LLM bill and compare the cost of switching models, routing easy requests, caching repeated input and batching work that can wait.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The manual calculator runs in your browser and needs no environment variables or API keys. Drafts stay in local storage on the current device.

Use `npm run check` for lint, type checking and [tests](TESTS.md). Run `npm run build` and `npm start` to try the production build. For Vercel, import the repository, select the Next.js preset and use the repository root.

## Check the example

40,000 requests with 1,500 input tokens and 300 output tokens each use 60 million input tokens and 12 million output tokens. At $2 and $10 per million respectively, the bill is $240. Batching 20% at half price saves $24 monthly. At constant usage that saves $288 in a year.

## Decisions

- Next.js lets the calculator run locally in the browser and keeps the optional intake key on the server.
- [Prices](PRICING_SOURCES.md) live in a small TypeScript table so a quote can be reproduced without calling a provider.
- A blank field hides the estimate. Treating it as zero would make an unfinished workload look cheaper.
- The calculation keeps fractional cents until display. Tiny requests add up.
- The commitment is off by default. Turning it on applies the assumed 20% to the balance left after the other savings.

## Compare models

Choose **Compare models & savings** to see three scenarios. The editor shows a quick batch estimate. The report also uses the repeated prefix, task and quality setting.

- **Keep current** estimates batch and cache savings on the existing models. The example has only 450 repeated tokens on Sol, so the total stays at $216.
- **Route 20%** tries a smaller model on one in five requests. The example moves 8,000 requests if a cheaper eligible split exists.
- **Best eligible model** compares the whole workload across [task tiers](MODEL_TIERS.md). Test a few real examples before switching. Token counts, quality and latency can change.

The [pricing notes](PRICING_SOURCES.md) cover cache writes and minimums. Move the hit-rate slider to check how much the result depends on the assumed 75%.

## Optional AI intake

Copy `.env.example` to `.env.local` and set `OPENAI_API_KEY`, `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. Restart Next.js. For Vercel, set the same server variables in the project and redeploy. Use a dedicated key and one shared persistent Upstash database with eviction disabled. Keep credentials out of Git.

Select **Describe your workload** and enter a short example without sensitive data. Review the inferred fields and fill in missing counts. **Replace & calculate** overwrites the current draft. **Discard draft** keeps it. With no credentials, keep using the manual form. See [PROMPTS.md](PROMPTS.md) for the exact prompt, schema, daily budget and failure cases.
