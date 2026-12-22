import { handleSave } from '../../../server/reports'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  return handleSave(request)
}
