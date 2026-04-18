type Props = { onNext: () => void }

export function BreatheStep({ onNext }: Props) {
  return (
    <div className="flex flex-col items-center text-center gap-8">
      <div className="rounded-2xl p-8 w-full" style={{ background: '#BEE6F2' }}>
        <h2 className="text-2xl font-bold mb-4" style={{ color: '#111111' }}>
          Let&apos;s start with a breath
        </h2>
        <p className="text-base leading-relaxed mb-6" style={{ color: '#333' }}>
          Before we begin, take one slow, deep breath.
        </p>
        <p className="text-lg font-medium" style={{ color: '#E1446F' }}>
          Breathe in… 2… 3… 4…
        </p>
        <p className="text-lg font-medium mt-2" style={{ color: '#8FD3E8' }}>
          Hold… 2… 3… 4…
        </p>
        <p className="text-lg font-medium mt-2" style={{ color: '#96C85B' }}>
          Breathe out… 2… 3… 4…
        </p>
      </div>
      <button
        onClick={onNext}
        className="rounded-xl px-8 py-4 text-base font-bold text-white"
        style={{ background: '#E1446F' }}
      >
        I&apos;m ready
      </button>
    </div>
  )
}
