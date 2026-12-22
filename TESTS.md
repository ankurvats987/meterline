# Tests

Use Node.js 24. Run `npm ci` once, then `npm test` to run all five files. No network access or API keys are needed during the tests.

## test/cost.test.ts

Run `node --test test/cost.test.ts` to check the base calculation.

1. Input and output are billed separately. The sample bill is $20 plus $16.
2. Zero requests cost nothing.
3. A single request can cost less than a cent.
4. Negative token counts fail.
5. A missing rate parsed as NaN fails.

## test/workload.test.ts

Run `node --test test/workload.test.ts` to check the calculator.

1. The example costs $120 for input and $120 for output, with $24 in batch savings.
2. Applying the commitment to the remaining balance prevents double counting.
3. Batching one line leaves the other line unchanged.
4. DeepSeek peak rates double both prices with no batch savings.
5. A prompt one token over the OpenAI threshold changes both rates.
6. Clearing a required field hides the total until the line is complete.
7. Invalid percentages and missing models fail draft validation.

## Manual browser check

Load the example. Set the batch slider to 50% and switch on committed capacity. Expect $144 per month and $1,152 in annual savings. Add another workload, change its provider, and reload. Both lines and the switch should persist. Remove the second line and reset the example.

## test/optimizer.test.ts

Run `node --test test/optimizer.test.ts`.

1. Ten requests, half batched, leave one cache write and four reads at a 100% hit rate. The commitment applies last.
2. Short prefixes, cold caches, a fully batched line and unprofitable writes save nothing on cache. Invalid hit rates fail.
3. Mistral rounds 127 tokens down to 64. Models without read prices earn nothing.
4. DeepSeek uses peak reads after two cold requests and skips batch.
5. The example routes 8,000 requests or changes the entire model. A line with four requests routes none.
6. Quality and size limits exclude unsuitable alternatives.
7. Across 21 models, six tasks, three quality settings and three strategies, the five savings amounts add up to the change in the bill. Options meet their tier and sort by price.
8. Blank counts block the report. Zero volume leaves other lines unchanged.

## test/intake.test.ts

Run `node --test test/intake.test.ts`. These tests replace fetch with simulated Redis and OpenAI responses.

1. Inferred values stay distinct from explicit zeroes. Missing volume stays blank.
2. Empty, all-null, incomplete and oversized sets of lines fail.
3. Wrong providers, invented models, extra fields and invalid units fail.
4. A valid request reserves quota before one structured call.
5. Bad input and missing configuration make no network requests.
6. Malformed JSON, invalid fields and incomplete output return safe errors.
7. A timeout returns 504 without a retry.
8. The sixth request in one minute is blocked.
9. Daily reservation 401 is blocked.
10. A failed expiry acknowledgement stops the provider request.

## Manual intake and report checks

With no environment variables, try the text form. The existing estimate should stay editable. With the keys configured, try the example in [PROMPTS.md](PROMPTS.md). Check the inferred labels, edit a suggestion and discard it. Repeat and accept. Reload and check the accepted fields. A draft under review should never show a price.

Reset the example. In the report, choose **Keep current** and check $216.00. Apply the commitment and check $172.80. Turn it off, switch to **Route 20%** and check 8,000 requests. **Best eligible model** should show $15.83 at a 75% hit rate and $2,690.03 in annual savings. The annual number uses the unrounded monthly amount.

## test/reports.test.ts

Run `node --test test/reports.test.ts`. The tests substitute storage and email functions. The Resend request test intercepts fetch before it reaches the network.

1. Recompute the example and keep every contact field out of the public snapshot.
2. Reject submitted prices, unexpected fields, invalid counts, long inputs and oversized JSON.
3. Evaluate the $50 and $1,000 boundaries and reject a mismatched call request.
4. Create an anonymous link without sending mail.
5. Block writes after a rate limit and suppress mail on database failure.
6. Submit one email after saving. Use the configured origin even with a different request host.
7. Return a usable link after an email timeout.
8. Reject malformed report IDs without a database connection.

## Check saved reports with Postgres

Run the [setup steps](README.md#save-and-share-reports) against a test database. Start with no email credentials.

1. Select **Keep current** on the example. Open the email form and opt into price drops. Save. Expect a copyable link and a message about unavailable email.
2. Open the link in a private window. Check $240 current cost, $216 estimated cost, $288 annual savings and a green batch bar matching the $24 legend entry. Check that the HTML contains no contact values and the card at `/r/<id>/card` shows $288.
3. Edit the original to 400,000 requests and choose **Best eligible model**. Check the call option. Create a link without an email. The new link should differ, and the first should still show $288 in annual savings.
4. In the same minute, try a sixth save from one IP. Expect HTTP 429. Check an invalid ID for a missing report.
5. Configure a verified sender and use an inbox you control to check the real link before launch.
