# TokenTab

TokenTab helps developers estimate their monthly LLM bill and decide how much traffic to send to batch APIs. Add a line for each workload to compare standard pricing with batching and an optional Meterline commitment.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The calculator runs in your browser and needs no environment variables or API keys. Drafts stay in local storage on the current device.

Use `npm run check` for lint, type checking and [tests](TESTS.md). Run `npm run build` and `npm start` to try the production build. For Vercel, import the repository, select the Next.js preset and use the repository root.

## Check the example

40,000 requests with 1,500 input tokens and 300 output tokens each use 60 million input tokens and 12 million output tokens. At $2 and $10 per million respectively, the bill is $240. Batching 20% at half price saves $24 monthly. At constant usage that saves $288 in a year.

## Decisions

- Next.js lets the calculator run locally in the browser and leaves room for a server-side intake endpoint later.
- [Prices](PRICING_SOURCES.md) live in a small TypeScript table so a quote can be reproduced without calling a provider.
- A blank field hides the estimate. Treating it as zero would make an unfinished workload look cheaper.
- The calculation keeps fractional cents until display. Tiny requests add up.
- The commitment is off by default. Turning it on applies the assumed 20% to the balance left after batch savings.

The current estimate uses the chosen models. It records task, quality and repeated prefix for future comparisons. It does not yet estimate cache hits, routing or model replacements.
