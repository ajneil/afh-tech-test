import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db/prisma'

export const dynamic = 'force-dynamic'
import { sendEmail } from '@/lib/email/mailer'
import { welcomeEmail } from '@/lib/email/templates/welcome'
import { checkInEmail } from '@/lib/email/templates/checkin'

export async function POST(request: NextRequest) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const { name, email } = body as Record<string, unknown>

  if (!name || typeof name !== 'string' || !email || typeof email !== 'string') {
    return Response.json({ error: 'Name and email are required' }, { status: 400 })
  }

  try {
    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return Response.json({ error: 'This email is already registered' }, { status: 400 })
    }

    const user = await prisma.user.create({ data: { name, email } })
    const checkIn = await prisma.checkIn.create({ data: { userId: user.id } })

    const appUrl = process.env.APP_URL ?? 'http://localhost:3000'
    const checkInUrl = `${appUrl}/checkin/${checkIn.token}`

    await sendEmail(email, 'Welcome to your Daily Check-In', welcomeEmail(name))
    await sendEmail(email, 'Your Daily Check-In is ready 🌱', checkInEmail(name, checkInUrl))

    return Response.json({ success: true })
  } catch {
    return Response.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
