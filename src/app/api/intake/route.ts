import { handleIntake } from '../../../server/parse'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  return handleIntake(request)
}
