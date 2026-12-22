import assert from 'node:assert/strict'
import test from 'node:test'
import { offer, snapshot, submission, type Snapshot, type Lead } from '../src/report.ts'
import { handleSave, sendLink } from '../src/server/reports.ts'
import { readReport } from '../src/server/store.ts'
import { example } from '../src/workload.ts'

const input = { form: { lines: [example], committed: false }, strategy: 'keep', hitRate: 75 }
const contact = {
  email: 'dev@example.org',
  company: 'Private Works',
  role: 'Engineer',
  spend: 'Under $50',
  interest: 'alert',
}
const id = '51343183-cb47-4d10-86b2-8010495cab58'
function request(body: unknown) {
  return new Request('https://untrusted.example/api/reports', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', host: 'untrusted.example' },
    body: JSON.stringify(body),
  })
}
function services() {
  const calls: string[] = []
  return {
    calls,
    async allowSave() {
      calls.push('limit')
      return true
    },
    async saveReport(_data: Snapshot, _lead?: Lead): Promise<typeof id> {
      calls.push('save')
      return id
    },
    async sendLink(_email: string, _link: string) {
      calls.push('send')
      return true
    },
  }
}

test('server computes the public report and keeps contact fields out', () => {
  const data = snapshot(submission.parse({ ...input, lead: contact }))
  assert.equal(data.report.current, 240)
  assert.equal(data.report.monthly, 216)
  assert.equal(data.report.annual, 288)
  assert.equal(data.form.lines[0].requestsPerMonth, 40000)
  assert.doesNotMatch(JSON.stringify(data), /dev@|Private Works|Engineer|spend|interest/)
})

test('reject injected prices, private fields, invalid counts and long submissions before saving', async () => {
  const store = services()
  for (const patch of [
    { annual: 99999 },
    { form: { ...input.form, company: 'not public' } },
    { form: { ...input.form, lines: [{ ...example, requestsPerMonth: '' }] } },
    { form: { ...input.form, lines: Array(26).fill(example) } },
    { hitRate: 101 },
    { lead: { email: 'bad' } },
    { lead: { ...contact, role: 'a'.repeat(101) } },
    { lead: { ...contact, company: 'a'.repeat(17000) } },
  ]) {
    const response = await handleSave(request({ ...input, ...patch }), store)
    assert.equal(response.status, 400)
  }
  const extraSpaces = new Request('http://localhost/api/reports', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: ' '.repeat(16384) + JSON.stringify(input),
  })
  assert.equal((await handleSave(extraSpaces, store)).status, 400)
  assert.deepEqual(store.calls, [])
})

test('call and price signup use the server estimate and strict boundaries', async () => {
  assert.deepEqual([0, 49.99, 50, 1000, 1000.01].map(offer), [
    'alert',
    'alert',
    'report',
    'report',
    'call',
  ])
  const store = services()
  const response = await handleSave(request({ ...input, lead: { ...contact, interest: 'call' } }), store)
  assert.equal(response.status, 400)
  assert.deepEqual(store.calls, ['limit'])
})

test('anonymous shares get a link with no contact or email request', async () => {
  const store = services()
  const response = await handleSave(request(input), store)
  assert.equal(response.status, 201)
  assert.deepEqual(await response.json(), { path: `/r/${id}`, emailed: false })
  assert.deepEqual(store.calls, ['limit', 'save'])
})

test('rate limits and database failures prevent sending', async () => {
  const store = services()
  store.allowSave = async () => false
  const rejected = await handleSave(request({ ...input, lead: contact }), store)
  assert.equal(rejected.status, 429)
  assert.deepEqual(store.calls, [])
  store.allowSave = async () => true
  store.saveReport = async () => {
    throw new Error('private database details')
  }
  const failure = await handleSave(request({ ...input, lead: contact }), store)
  assert.equal(failure.status, 503)
  assert.doesNotMatch(await failure.text(), /private database details/)
  assert.deepEqual(store.calls, [])
})

test('Resend gets one link on the configured domain only after the report is stored', async (t) => {
  const previous = process.env
  process.env = {
    ...previous,
    APP_URL: 'https://reports.example.org',
    REPORT_FROM: 'test@example.org',
    RESEND_API_KEY: 'fake',
  }
  t.after(() => {
    process.env = previous
  })
  const store = services()
  const calls = t.mock.method(globalThis, 'fetch', async () => {
    store.calls.push('send')
    return Response.json({ id: 'test' })
  })
  store.sendLink = sendLink
  const response = await handleSave(request({ ...input, lead: contact }), store)
  assert.deepEqual(store.calls, ['limit', 'save', 'send'])
  const [url, init] = calls.mock.calls[0].arguments
  assert.equal(url, 'https://api.resend.com/emails')
  const body = JSON.parse(String(init?.body))
  assert.deepEqual(body.to, [contact.email])
  assert.ok(body.text.includes(`https://reports.example.org/r/${id}`))
  assert.doesNotMatch(body.text, /untrusted|Private Works/)
  assert.deepEqual(await response.json(), { path: `/r/${id}`, emailed: true })
})

test('a provider timeout leaves the saved link available', async () => {
  const store = services()
  store.sendLink = async () => {
    throw new Error('timeout')
  }
  const response = await handleSave(request({ ...input, lead: contact }), store)
  assert.equal(response.status, 201)
  assert.deepEqual(await response.json(), { path: `/r/${id}`, emailed: false })
})

test('invalid report ids fail without connecting to Postgres', async () => {
  assert.equal(await readReport('bad-id'), null)
})
