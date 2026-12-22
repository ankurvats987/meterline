import { offer, snapshot, submission } from '../report.ts'
import { readJson } from './body.ts'
import { allowSave, saveReport } from './store.ts'

// Never use a visitor's Host header to build an emailed link.
export function siteUrl() {
  const configured =
    process.env.APP_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : 'http://localhost:3000')
  const url = new URL(configured)
  const local = ['localhost', '127.0.0.1'].includes(url.hostname)
  if (url.protocol !== 'https:' && !(local && url.protocol === 'http:' && !process.env.VERCEL)) {
    throw new Error('Set APP_URL to your HTTPS origin')
  }
  return url.origin
}

export async function sendLink(email: string, link: string) {
  const key = process.env.RESEND_API_KEY
  const from = process.env.REPORT_FROM
  if (!key || !from) return false
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from,
      to: [email],
      subject: 'Your TokenTab savings report',
      text: `Your LLM cost comparison is ready.\n\nView the saved report at ${link}\n\nAnyone with this link can see the models, volumes and costs. Your contact details stay private.\n\nTokenTab by Meterline`,
    }),
    signal: AbortSignal.timeout(6000),
    redirect: 'error',
  })
  return response.ok && Boolean((await response.json()).id)
}

const services = { allowSave, saveReport, sendLink }
export async function handleSave(request: Request, store = services) {
  const data = submission.safeParse(await readJson(request, 16384).catch(() => null))
  if (!data.success)
    return Response.json(
      { error: 'Check your email and workload fields. Save up to 25 complete workloads.' },
      { status: 400 },
    )
  const { lead } = data.data
  try {
    if (!(await store.allowSave(request.headers, lead?.email))) {
      return Response.json({ error: 'Too many saves or email requests. Try later.' }, { status: 429 })
    }
    const details = snapshot(data.data)
    if (lead && lead.interest !== 'report' && lead.interest !== offer(details.report.savings)) {
      return Response.json(
        { error: 'This offer changed. Review the current estimate.' },
        { status: 400 },
      )
    }
    const origin = siteUrl()
    const id = await store.saveReport(details, lead)
    const path = `/r/${id}`
    const emailed = lead ? await store.sendLink(lead.email, origin + path).catch(() => false) : false
    return Response.json({ path, emailed }, { status: 201, headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return Response.json(
      { error: 'Saving is unavailable. Your estimate is still here. Please try again later.' },
      { status: 503 },
    )
  }
}
