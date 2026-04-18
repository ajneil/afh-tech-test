import { SignupSection } from '@/features/signup'

export default function HomePage() {
  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center px-4 py-16"
      style={{ background: '#FFFDF8' }}
    >
      <div className="w-full max-w-lg">
        <div className="mb-12 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest mb-4" style={{ color: '#E1446F' }}>
            Action for Happiness
          </p>
          <h1 className="text-4xl font-bold leading-tight mb-4" style={{ color: '#111111' }}>
            Your Daily Check-In
          </h1>
          <p className="text-lg leading-relaxed" style={{ color: '#444444' }}>
            A gentle pause each day to breathe, reflect, and set one small intention.
            It only takes a few minutes — and those minutes matter.
          </p>
        </div>

        <div
          className="rounded-2xl p-8"
          style={{ background: '#BEE6F2' }}
        >
          <SignupSection />
        </div>

        <p className="mt-6 text-center text-sm" style={{ color: '#888' }}>
          Free to join. No passwords. Just a daily moment for you.
        </p>
      </div>
    </main>
  )
}
