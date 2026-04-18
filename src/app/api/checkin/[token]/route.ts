import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db/prisma'

export const dynamic = 'force-dynamic'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params

  try {
    const checkIn = await prisma.checkIn.findUnique({ where: { token } })

    if (!checkIn) {
      return Response.json({ status: 'not_found' }, { status: 404 })
    }

    if (checkIn.completedAt) {
      return Response.json({ status: 'completed' })
    }

    return Response.json({ status: 'pending' })
  } catch {
    return Response.json({ status: 'not_found' }, { status: 404 })
  }
}
