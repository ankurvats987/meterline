import assert from 'node:assert/strict'
import test from 'node:test'
import { models } from '../src/models.ts'
import { optimize, type Strategy } from '../src/optimizer.ts'
import { tier } from '../src/tiers.ts'
import { example, type Line, qualities, tasks } from '../src/workload.ts'

function close(actual: number, expected: number) {
  assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} != ${expected}`)
}

function run(fields: Partial<Line>, strategy: Strategy = 'keep', hits = 100, committed = false) {
  const report = optimize({ lines: [{ ...example, ...fields }], committed }, strategy, hits)
  assert.ok(report)
  return report
}

const shared = {
  requestsPerMonth: 10,
  inputTokensPerRequest: 2048,
  outputTokensPerRequest: 0,
  prefix: 50,
  batch: 50,
}

test('only the five live requests get a cache write and four reads', () => {
  const result = run(shared, 'keep', 100, true)
  const cache = (1024 * (4 * (2 - 0.1) - 0.5)) / 1e6
  close(result.levers.cache, cache)
  close(result.levers.batch, 0.01024)
  close(result.levers.capacity, (0.04096 - 0.01024 - cache) * 0.2)
  close(result.monthly, (0.04096 - 0.01024 - cache) * 0.8)
})

test('short prefixes, cold caches, all-batch traffic and expensive misses earn nothing', () => {
  for (const fields of [
    { inputTokensPerRequest: 2047 },
    { batch: 100 },
    { requestsPerMonth: 2 },
    { prefix: 0 },
  ]) {
    assert.equal(run({ ...shared, ...fields }).levers.cache, 0)
  }
  assert.equal(run(shared, 'keep', 10).levers.cache, 0)
  assert.throws(() => run(shared, 'keep', 101), RangeError)
})

test('Mistral reuses full blocks only and unpriced caches are skipped', () => {
  const fields = { ...shared, prefix: 100, inputTokensPerRequest: 127 }
  close(run({ ...fields, model: 'Mistral 5 Flash' }).levers.cache, (64 * 4 * (0.21 - 0.025)) / 1e6)
  for (const model of ['Ministral 3B', 'Qwen3.8 27B'])
    assert.equal(run({ ...shared, model }).levers.cache, 0)
})

test('DeepSeek peak reads follow two warm-up requests and have no batch discount', () => {
  const result = run({ ...shared, model: 'DeepSeek V4 Pro', peak: true })
  close(result.levers.cache, (8 * 1024 * (1.32 - 0.044)) / 1e6)
  assert.equal(result.levers.batch, 0)
})

test('routing and a full replacement are mutually exclusive', () => {
  const split = run({}, 'split', 75)
  const best = run({}, 'best', 75)
  assert.equal(split.rows[0].routed, 8000)
  assert.ok(split.levers.routing > 0)
  assert.equal(split.levers.model, 0)
  assert.equal(best.levers.routing, 0)
  assert.ok(best.levers.model > 0)
  assert.equal(run({ requestsPerMonth: 4 }, 'split').rows[0].routed, 0)
  close(best.monthly, 15.83094216)
  close(best.annual, (240 - best.monthly) * 12)
})

test('frontier requirements and size limits can rule out a switch', () => {
  const row = run({ model: 'Ministral 3B', quality: 'Must stay frontier' }, 'best').rows[0]
  assert.equal(row.warning, true)
  assert.ok(row.options.every((option) => option.tier === 3))
  assert.equal(run({ inputTokensPerRequest: 1000000 }, 'best').rows[0].options.length, 0)
})

test('every task, quality and strategy reconciles across the catalogue', () => {
  for (const { name: model } of models)
    for (const task of tasks)
      for (const quality of qualities) {
        for (const strategy of ['best', 'split', 'keep'] as const) {
          const report = run(
            { model, task, quality, inputTokensPerRequest: 12000, prefix: 65 },
            strategy,
            75,
            true,
          )
          const row = report.rows[0]
          const sum = Object.values(report.levers).reduce((total, value) => total + value, 0)
          close(sum, report.current - report.monthly)
          assert.ok(report.monthly >= 0 && report.savings >= 0)
          assert.equal(row.options.length, 3)
          assert.ok(
            row.options.every(
              (option, i) =>
                option.tier >= row.minimum && (!i || row.options[i - 1].monthly <= option.monthly),
            ),
          )
          if (row.target) assert.ok(tier(row.target, task) >= row.minimum)
          if (!row.warning) assert.ok(row.selected.tier >= row.minimum)
        }
      }
})

test('incomplete lines block the report and a zero-volume line costs nothing', () => {
  const form = { lines: [example, { ...example, id: 2, requestsPerMonth: 0 }], committed: false }
  assert.equal(optimize(form)?.current, 240)
  assert.equal(
    optimize({ ...form, lines: [example, { ...example, id: 2, requestsPerMonth: '' }] }),
    null,
  )
})
