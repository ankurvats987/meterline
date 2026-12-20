# Tests

Use Node.js 24. Run `npm ci` once, then `npm test` to run both files. No network access or API keys are needed during the tests.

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
