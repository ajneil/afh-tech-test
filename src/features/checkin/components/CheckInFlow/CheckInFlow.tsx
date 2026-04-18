'use client'

import { useCheckIn } from '../../hooks/useCheckIn'
import { ProgressIndicator } from '../ProgressIndicator'
import { BreatheStep } from '../steps/BreatheStep'
import { ReflectStep } from '../steps/ReflectStep'
import { GratitudeStep } from '../steps/GratitudeStep'
import { IntentionStep } from '../steps/IntentionStep'

type Props = { token: string }

export function CheckInFlow({ token }: Props) {
  const { step, nextStep, fields, setField, submitting, submitted, error, handleSubmit } =
    useCheckIn(token)

  if (submitted) {
    return (
      <div className="flex flex-col items-center text-center gap-6 w-full max-w-lg">
        <p className="text-5xl">🌟</p>
        <h2 className="text-2xl font-bold" style={{ color: '#111111' }}>
          Well done, you!
        </h2>
        <p className="text-base leading-relaxed" style={{ color: '#555' }}>
          You&apos;ve completed today&apos;s check-in. Carry that intention with you — it matters.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8 w-full max-w-lg">
      <ProgressIndicator currentStep={step} />

      {error && (
        <div role="alert" className="rounded-xl px-4 py-3 text-sm" style={{ background: '#FEE2E2', color: '#991B1B' }}>
          {error}
        </div>
      )}

      {step === 1 && <BreatheStep onNext={nextStep} />}
      {step === 2 && (
        <ReflectStep
          value={fields.reflection}
          onChange={(v) => setField('reflection', v)}
          onNext={nextStep}
        />
      )}
      {step === 3 && (
        <GratitudeStep
          value={fields.gratitude}
          onChange={(v) => setField('gratitude', v)}
          onNext={nextStep}
        />
      )}
      {step === 4 && (
        <IntentionStep
          value={fields.intention}
          onChange={(v) => setField('intention', v)}
          onSubmit={handleSubmit}
          submitting={submitting}
        />
      )}
    </div>
  )
}
