import { createHash, randomUUID } from 'node:crypto'
import postgres from 'postgres'
import type { Lead, Snapshot } from '../report.ts'

let pool: ReturnType<typeof postgres> | undefined
function database() {
  if (!process.env.DATABASE_URL) throw new Error('Missing DATABASE_URL')
  pool ??= postgres(process.env.DATABASE_URL, {
    max: 3,
    prepare: false,
    connect_timeout: 5,
    idle_timeout: 15,
  })
  return pool
}

async function take(scope: string, value: string, seconds: number, max: number) {
  const sql = database()
  const window = Math.floor(Date.now() / (seconds * 1000))
  const bucket = createHash('sha256').update(`${scope}:${window}:${value}`).digest('hex')
  const [row] = await sql`
    insert into report_limits (bucket, hits, expires_at)
    values (${bucket}, 1, now() + ${seconds} * interval '1 second')
    on conflict (bucket) do update set hits = report_limits.hits + 1
    returning hits`
  return row.hits <= max
}

export async function allowSave(headers: Headers, email?: string) {
  const sql = database()
  const ip = process.env.VERCEL === '1' ? headers.get('x-forwarded-for')?.split(',')[0].trim() : null
  if (!(await take('ip', ip || 'local', 60, 5))) return false
  await sql`delete from report_limits where expires_at < now()`
  if (!email) return true
  return (
    (await take('recipient', email.toLowerCase(), 3600, 3)) && (await take('mail', 'all', 86400, 90))
  )
}

export async function saveReport(data: Snapshot, lead?: Lead) {
  const sql = database()
  const id = randomUUID()
  await sql.begin(async (tx) => {
    await tx`insert into reports (id, snapshot) values (${id}, ${tx.json(data)})`
    if (lead) {
      await tx`insert into leads (report_id, email, company, role, spend_band, interest)
        values (${id}, ${lead.email}, ${lead.company || null}, ${lead.role || null}, ${lead.spend || null}, ${lead.interest})`
    }
  })
  return id
}

export async function readReport(id: string): Promise<Snapshot | null> {
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id)) return null
  const sql = database()
  const [row] = await sql`select snapshot from reports where id = ${id}`
  return row?.snapshot ?? null
}
