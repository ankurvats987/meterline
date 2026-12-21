// INCR is atomic across serverless instances. A rejected or timed-out call is not refunded.
async function increment(key: string, seconds: number) {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) throw new Error('Missing rate limiter')
  const response = await fetch(`${url.replace(/\/$/, '')}/multi-exec`, {
    method: 'POST',
    cache: 'no-store',
    redirect: 'error',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify([
      ['INCR', key],
      ['EXPIRE', key, seconds],
    ]),
    signal: AbortSignal.timeout(2500),
  })
  if (!response.ok) throw new Error('Rate limiter unavailable')
  const [counter, expiry] = await response.json()
  if (!Number.isSafeInteger(counter?.result) || counter.result < 1 || expiry?.result !== 1) {
    throw new Error('Invalid counter')
  }
  return counter.result as number
}

export async function reserve(headers: Headers, now = Date.now()) {
  // Only trust the deployment proxy. Self-hosted traffic shares the local bucket.
  const ip = process.env.VERCEL === '1' ? headers.get('x-forwarded-for')?.split(',')[0].trim() : null
  const minute = Math.floor(now / 60000)
  const attempts = await increment(`tokentab:intake:${minute}:${ip || 'local'}`, 120)
  if (attempts > 5) return 'Too many attempts. Try again next minute.'
  const day = new Date(now).toISOString().slice(0, 10)
  const used = await increment(`tokentab:daily:${day}`, 172800)
  // Reserve $0.01 per attempt, at most $4 per UTC day. See PROMPTS.md.
  if (used > 400) return 'Daily AI budget reached. Try again after midnight UTC.'
  return null
}
