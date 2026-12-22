# How TokenTab works

```mermaid
flowchart TD
  A[Manual input] --> B[Workload editor]
  C[Plain English] --> D[Next.js intake route]
  D --> E[Upstash counters]
  E -->|Allowed| F[OpenAI structured output]
  F --> G[Validate and review]
  G -->|Accept| B
  D -->|Unavailable| B
  B --> H[Browser cost engine]
  H --> I[Interactive report]
  I -->|Save| J[Next.js reports route]
  J --> K[Rate limit and recalculate]
  K --> L[(Postgres)]
  L --> M[Public snapshot and social card]
  L -->|Email requested| N[Resend]
```

## What runs where

I used Next.js because the calculator needs immediate feedback as someone drags a slider, while a link preview needs real HTML before JavaScript loads. Both paths use the same TypeScript code for prices and the same React components for the chart and breakdown. Only the server reads credentials.

The editor saves structured draft fields on the current device. Manual input works without a backend. Optional plain-English input goes to the intake route. Zod checks the result, the user sees which fields were inferred, and only accepted fields enter the editor. An error leaves the current draft alone.

The browser prices each line at standard rates, filters alternatives by task and quality, and compares a full switch with a smaller routing trial. It prices batch first and caches the remaining input prefix after accounting for writes. These groups are separate so a request only earns one of those discounts. The optional commitment takes 20% off the remaining bill. Applying it earlier would count savings on spend already removed. See [pricing](PRICING_SOURCES.md) and [model tiers](MODEL_TIERS.md).

## Sharing and email

`POST /api/reports` accepts up to 16 KiB of JSON with at most 25 complete lines, the strategy, the hit rate and an optional contact. The server rejects submitted totals and calculates a fresh quote. Postgres commits a new snapshot and any lead in one transaction. A failed write cannot trigger email.

A report has a random UUID. The public route and its 1200 × 630 preview only read the snapshot column in `reports`. It includes models, volumes, settings and the calculated breakdown so old amounts survive price updates. The link is public. The page asks search engines to skip indexing and the form warns about sharing. Email, company, role, spend band and follow-up choice are stored in `leads`. Deleting a report also removes its contact row.

Resend gets the recipient and a link built from the configured site origin. The app waits up to six seconds. If delivery submission fails, the link stays available to copy. Calls and price-drop requests are opt-in leads for follow-up. Automatic scheduling and ongoing price monitoring are outside this version.

## Limits and failure modes

- Intake allows five attempts per minute per IP. It limits input to 2,000 characters and output to 1,600 tokens. Two Redis calls have 2.5-second timeouts and the single model call has a 12-second timeout. Each attempt reserves one cent before inference. At 400 attempts per UTC day, AI pauses until the next day. The $4 allowance leaves a $1 buffer. The [prompt notes](PROMPTS.md) show the math. Without Redis the app skips AI.
- Saves allow five valid submissions per minute per IP. Email attempts also have a limit of three per recipient per hour and 90 across the app per UTC day. Postgres increments counters atomically in fixed windows. The keys are hashes including the window. Each accepted IP check clears expired rows. Failed deliveries consume a slot.
- Both routes use the Vercel proxy header only on Vercel. Other hosts share a single bucket until a trusted proxy is configured. A database outage stops saves. Visitors can continue using the local calculator.

## At 10,000 reports a day

I'd measure peak traffic around launches and track database connection waits, share-page reads and delivery failures separately. The calculator already runs on the visitor's device. I'd keep a pooled Postgres URL, cache immutable public pages and cards at the edge with deletion invalidation, and move counter cleanup to a scheduled job. I'd put email in a transactional outbox with a unique report ID, retries and delivery tracking. The 90-email ceiling would need a funded delivery plan before raising it. The AI budget would still stop new model calls at the limit, so I'd keep manual entry prominent.
