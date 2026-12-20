import assert from 'node:assert/strict'
import test from 'node:test'
import { draft, estimate, example, quote } from '../src/workload.ts'

test('40k Sol requests use 60M input and 12M output tokens', () => {
  assert.deepEqual(quote(example), { inputCost: 120, outputCost: 120, total: 240, batchSavings: 24 })
})

test('a commitment applies to the balance after batching, avoiding double counting', () => {
  const bill = estimate({ lines: [{ ...example, batch: 50 }], committed: true })
  assert.equal(bill?.batch, 60)
  assert.equal(bill?.capacity, 36)
  assert.equal(bill?.monthly, 144)
  assert.equal(bill?.annualSavings, 1152)
})

test('batching one workload does not discount another', () => {
  const lines = [
    { ...example, batch: 100 },
    { ...example, batch: 0 },
  ]
  assert.equal(estimate({ lines, committed: false })?.monthly, 360)
})

test('DeepSeek peak prices double and do not include a batch discount', () => {
  const line = { ...example, model: 'DeepSeek V4 Pro', batch: 100 }
  const normal = quote(line)
  const peak = quote({ ...line, peak: true })
  assert.ok(peak && normal)
  assert.equal(peak.total, 2 * normal.total)
  assert.equal(peak.batchSavings, 0)
})

test('long prompts change both rates only above the threshold', () => {
  const line = { ...example, requestsPerMonth: 1000, outputTokensPerRequest: 1000 }
  assert.equal(quote({ ...line, inputTokensPerRequest: 272000 })?.total, 554)
  assert.equal(quote({ ...line, inputTokensPerRequest: 272001 })?.total, 1103.004)
})

test('an incomplete line hides the aggregate instead of silently counting it as zero', () => {
  assert.equal(
    estimate({ lines: [example, { ...example, requestsPerMonth: '' }], committed: false }),
    null,
  )
})

test('rejects unknown models and out-of-range percentages in saved forms', () => {
  for (const change of [{ model: 'old name' }, { batch: 101 }, { prefix: -1 }]) {
    assert.equal(
      draft.safeParse({ lines: [{ ...example, ...change }], committed: false }).success,
      false,
    )
  }
})
