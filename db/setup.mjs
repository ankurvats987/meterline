import postgres from 'postgres'

if (!process.env.DATABASE_URL) {
  console.error('Set DATABASE_URL in .env.local first.')
  process.exit(1)
}

const sql = postgres(process.env.DATABASE_URL, { max: 1, prepare: false })
try {
  await sql.file('db/schema.sql')
  console.log('Report tables are ready.')
} finally {
  await sql.end()
}
