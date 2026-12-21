import assert from 'node:assert/strict'
import test, { type TestContext } from 'node:test'
import { toReview } from '../src/intake.ts'
import { handleIntake, providerBody } from '../src/server/parse.ts'

const chat = {
  provider: 'OpenAI',
  model: 'GPT-6.2 Sol',
  requestsPerMonth: 40000,
  inputTokensPerRequest: null,
  outputTokensPerRequest: null,
  prefix: 0,
  quality: null,
  task: 'Chat',
  batch: 10,
  peak: null,
}

test('review keeps explicit zeroes, marks estimates and requires missing counts', () => {
  const [first, second] = toReview({
    lines: [chat, { ...chat, model: null, task: 'Classification / extraction', requestsPerMonth: null }],
  })
  assert.equal(first.line.prefix, 0)
  assert.ok(!first.inferred.includes('prefix'))
  assert.equal(second.line.outputTokensPerRequest, 30)
  assert.equal(second.line.requestsPerMonth, '')
  assert.ok(second.inferred.includes('model') && second.inferred.includes('outputTokensPerRequest'))
})

test('reject empty results, all-null records and partial schemas', () => {
  const empty = Object.fromEntries(Object.keys(chat).map((key) => [key, null]))
  for (const lines of [[], [empty], [{ model: 'GPT-6 Luna' }], Array(6).fill(chat)]) {
    assert.throws(() => toReview({ lines }))
  }
})

test('reject invented models, mismatched providers, extra fields and invalid units', () => {
  for (const fields of [
    { model: 'Made Up' },
    { provider: 'Google' },
    { peak: true },
    { cost: 42 },
    { prefix: 101 },
    { batch: -1 },
    { requestsPerMonth: '40k' },
  ]) {
    assert.throws(() => toReview({ lines: [chat, { ...chat, ...fields }] }))
  }
})

function request(description = '40k chats per month') {
  return new Request('http://localhost/api/intake', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ description }),
  })
}

function reply(text: string) {
  return Response.json({
    status: 'completed',
    output: [{ type: 'message', content: [{ type: 'output_text', text }] }],
  })
}

function mockServices(t: TestContext, provider: () => Response, minute = 1, day = 1, expiry = 1) {
  const previous = process.env
  process.env = {
    ...previous,
    OPENAI_API_KEY: 'test',
    UPSTASH_REDIS_REST_URL: 'https://redis.invalid',
    UPSTASH_REDIS_REST_TOKEN: 'test',
  }
  t.after(() => {
    process.env = previous
  })
  return t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    if (url === 'https://redis.invalid/multi-exec') {
      const [[, key]] = JSON.parse(String(init.body))
      return Response.json([
        { result: key.startsWith('tokentab:daily:') ? day : minute },
        { result: expiry },
      ])
    }
    return provider()
  })
}

test('a valid submission reserves quota before one structured request', async (t) => {
  const data = { lines: [chat] }
  const calls = mockServices(t, () => reply(JSON.stringify(data)))
  const res = await handleIntake(request())
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), data)
  assert.equal(calls.mock.callCount(), 3)
  const [url, init] = calls.mock.calls[2].arguments
  assert.equal(url, 'https://api.openai.com/v1/responses')
  assert.deepEqual(JSON.parse(String(init?.body)), providerBody('40k chats per month'))
  assert.equal(res.headers.get('cache-control'), 'no-store')
})

test('bad input and missing configuration never reach a service', async (t) => {
  const calls = mockServices(t, () => reply(''))
  for (const value of ['  ', 'a'.repeat(2001), `${' '.repeat(13000)}abc`]) {
    assert.equal((await handleIntake(request(value))).status, 400)
  }
  delete process.env.OPENAI_API_KEY
  assert.equal((await handleIntake(request())).status, 503)
  assert.equal(calls.mock.callCount(), 0)
})

test('invalid JSON, bad fields and incomplete responses return safe errors', async (t) => {
  const responses = [
    reply('secret'),
    reply(JSON.stringify({ lines: [{ ...chat, batch: 110 }] })),
    Response.json({ status: 'incomplete' }),
  ]
  mockServices(t, () => responses.shift() as Response)
  for (let i = 0; i < 3; i++) {
    const result = await handleIntake(request())
    assert.equal(result.status, 502)
    assert.doesNotMatch(await result.text(), /secret|batch/)
  }
})

test('provider timeout returns a retryable error without another model call', async (t) => {
  const calls = mockServices(t, () => {
    throw new DOMException('timeout', 'TimeoutError')
  })
  assert.equal((await handleIntake(request())).status, 504)
  assert.equal(calls.mock.callCount(), 3)
})

for (const [label, minute, day, expiry, status, count] of [
  ['sixth attempt in one minute', 6, 1, 1, 429, 1],
  ['401st daily reservation', 1, 401, 1, 429, 2],
  ['missing expiry acknowledgement', 1, 1, 0, 502, 1],
] as const) {
  test(`${label} blocks the model call`, async (t) => {
    const calls = mockServices(t, () => reply(''), minute, day, expiry)
    assert.equal((await handleIntake(request())).status, status)
    assert.equal(calls.mock.callCount(), count)
  })
}
