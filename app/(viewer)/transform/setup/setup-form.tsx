'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { calcDailyBudget, ACTIVITY_LABELS, type ActivityLevel, type Sex } from '@/lib/transform/points'

interface FormValues {
  current_weight_lbs: string
  goal_weight_lbs: string
  height_feet: string
  height_inches_rem: string
  birth_year: string
  sex: Sex
  activity_level: ActivityLevel
  is_challenge_participant: boolean
}

export function TransformSetupForm() {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { register, handleSubmit, watch } = useForm<FormValues>({
    defaultValues: {
      current_weight_lbs: '',
      goal_weight_lbs: '',
      height_feet: '',
      height_inches_rem: '0',
      birth_year: '',
      sex: 'other',
      activity_level: 'moderate',
      is_challenge_participant: true,
    },
  })

  const weight = parseFloat(watch('current_weight_lbs'))
  const activity = watch('activity_level')
  const sex = watch('sex')
  const preview = !isNaN(weight) && weight > 50
    ? calcDailyBudget(weight, activity, sex)
    : null

  async function onSubmit(values: FormValues) {
    setSaving(true)
    setError(null)

    const heightIn =
      (parseInt(values.height_feet || '0') * 12) + parseInt(values.height_inches_rem || '0')

    const res = await fetch('/api/transform/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        current_weight_lbs: parseFloat(values.current_weight_lbs),
        goal_weight_lbs: values.goal_weight_lbs ? parseFloat(values.goal_weight_lbs) : null,
        height_inches: heightIn > 0 ? heightIn : null,
        birth_year: values.birth_year ? parseInt(values.birth_year) : null,
        sex: values.sex,
        activity_level: values.activity_level,
        is_challenge_participant: values.is_challenge_participant,
      }),
    })

    setSaving(false)

    if (!res.ok) {
      setError('Something went wrong. Please try again.')
      return
    }

    router.push('/transform')
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Weight */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
            Current weight (lbs) <span className="text-red">*</span>
          </label>
          <input
            {...register('current_weight_lbs', { required: true })}
            type="number"
            min="50"
            max="999"
            step="0.1"
            placeholder="185"
            className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
          />
        </div>
        <div>
          <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
            Goal weight (lbs)
          </label>
          <input
            {...register('goal_weight_lbs')}
            type="number"
            min="50"
            max="999"
            step="0.1"
            placeholder="165"
            className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
          />
        </div>
      </div>

      {/* Height */}
      <div>
        <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
          Height (optional)
        </label>
        <div className="flex items-center gap-2">
          <div className="relative w-24">
            <input
              {...register('height_feet')}
              type="number"
              min="2"
              max="8"
              placeholder="5"
              className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
            />
            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-muted text-xs">ft</span>
          </div>
          <div className="relative w-24">
            <input
              {...register('height_inches_rem')}
              type="number"
              min="0"
              max="11"
              placeholder="10"
              className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
            />
            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-muted text-xs">in</span>
          </div>
        </div>
      </div>

      {/* Birth year + sex */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
            Birth year (optional)
          </label>
          <input
            {...register('birth_year')}
            type="number"
            min="1920"
            max={new Date().getFullYear() - 10}
            placeholder="1988"
            className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-ice text-sm placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-signal"
          />
        </div>
        <div>
          <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
            Sex
          </label>
          <select
            {...register('sex')}
            className="w-full bg-panel border border-raised rounded-lg px-3 py-2 text-sm text-ice focus:outline-none focus:ring-1 focus:ring-signal"
          >
            <option value="female">Female</option>
            <option value="male">Male</option>
            <option value="other">Prefer not to say</option>
          </select>
        </div>
      </div>

      {/* Activity level */}
      <div>
        <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-2">
          Activity level
        </label>
        <div className="space-y-2">
          {(Object.entries(ACTIVITY_LABELS) as [ActivityLevel, string][]).map(([value, label]) => (
            <label
              key={value}
              className={cn(
                'flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors',
                activity === value
                  ? 'border-signal/50 bg-signal/5'
                  : 'border-raised bg-panel hover:border-slate'
              )}
            >
              <input
                {...register('activity_level')}
                type="radio"
                value={value}
                className="accent-signal shrink-0"
              />
              <span className="text-sm text-mid leading-snug">{label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Daily budget preview */}
      {preview !== null && (
        <div className="p-4 bg-signal/10 border border-signal/30 rounded-xl text-center">
          <p className="text-xs font-mono text-signal uppercase tracking-wider mb-1">Your daily points budget</p>
          <p className="text-4xl font-serif font-bold text-ice">{preview}</p>
          <p className="text-xs text-mid mt-1">points per day</p>
        </div>
      )}

      {/* Challenge opt-in */}
      <label className="flex items-start gap-3 p-4 bg-panel border border-raised rounded-xl cursor-pointer hover:border-slate transition-colors">
        <input
          {...register('is_challenge_participant')}
          type="checkbox"
          className="accent-signal mt-0.5 shrink-0"
        />
        <div>
          <p className="text-sm text-ice font-medium">Join the Transformation Challenge</p>
          <p className="text-xs text-muted mt-0.5">
            Adds your progress to the community total. Only aggregate numbers are shown — your personal data is never public.
          </p>
        </div>
      </label>

      {error && <p className="text-red text-sm">{error}</p>}

      <button
        type="submit"
        disabled={saving}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-signal text-white rounded-xl text-sm font-sans font-medium hover:bg-signal/90 transition-colors disabled:opacity-50"
      >
        {saving && <Loader2 className="w-4 h-4 animate-spin" />}
        Save & go to dashboard
      </button>
    </form>
  )
}
