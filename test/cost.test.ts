import assert from 'node:assert/strict'
import test from 'node:test'
import { monthlyCost } from '../src/cost.ts'

const usage = {
  requestsPerMonth: 10_000,
  inputTokensPerRequest: 1_000,
  outputTokensPerRequest: 200
}

// Example prices in USD for the tests
const pricing = { inputPerMillion: 2, outputPerMillion: 8 }

test('10M input tokens and 2M output tokens cost $36', () => {
  const bill = monthlyCost(usage, pricing)
  assert.deepEqual(bill, { inputCost: 20, outputCost: 16, total: 36 })
})

test('no requests means no cost', () => {
  assert.equal(monthlyCost({ ...usage, requestsPerMonth: 0 }, pricing).total, 0)
})

test('one request can cost less than a cent', () => {
  const bill = monthlyCost({ ...usage, requestsPerMonth: 1 }, pricing)
  assert.equal(bill.total, 0.0036)
})

test('rejects negative token counts', () => {
  assert.throws(() => monthlyCost({ ...usage, inputTokensPerRequest: -1 }, pricing))
})

test('rejects a missing price parsed as NaN', () => {
  assert.throws(() => monthlyCost(usage, { ...pricing, outputPerMillion: NaN }))
})
