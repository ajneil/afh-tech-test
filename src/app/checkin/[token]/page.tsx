import { prisma } from '@/lib/db/prisma'
import { CheckInFlow } from '@/features/checkin'

type Props = {
  params: Promise<{ token: string }>
}

export default async function CheckInPage({ params }: Props) {
  const { token } = await params
  const checkIn = await prisma.checkIn.findUnique({ where: { token } })

  if (!checkIn) {
    return (
      <main
        className="min-h-screen flex flex-col items-center justify-center px-4 py-16 text-center"
        style={{ background: '#FFFDF8' }}
      >
        <p className="text-5xl mb-6">🔍</p>
        <h1 className="text-2xl font-bold mb-3" style={{ color: '#111111' }}>
          This link isn&apos;t valid
        </h1>
        <p className="text-base" style={{ color: '#555' }}>
          It may have expired or been used already. Check your email for a fresh link.
        </p>
      </main>
    )
  }

  if (checkIn.completedAt) {
    return (
      <main
        className="min-h-screen flex flex-col items-center justify-center px-4 py-16 text-center"
        style={{ background: '#FFFDF8' }}
      >
        <p className="text-5xl mb-6">🌟</p>
        <h1 className="text-2xl font-bold mb-3" style={{ color: '#111111' }}>
          You&apos;ve already completed today&apos;s check-in
        </h1>
        <p className="text-base" style={{ color: '#555' }}>
          Brilliant work. Take a breath and carry that intention with you today. See you tomorrow!
        </p>
      </main>
    )
  }

  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center px-4 py-16"
      style={{ background: '#FFFDF8' }}
    >
      <CheckInFlow token={token} />
    </main>
  )
}
