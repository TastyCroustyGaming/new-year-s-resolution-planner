'use client'

import { Check, Wand2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useI18n } from '@/lib/i18n'
import { PASTELS, type Pastel } from '@/lib/resolutions'

type ColorSwatchesProps = {
  value: Pastel | null
  onChange: (pastel: Pastel | null) => void
  label: string
  allowAuto?: boolean
}

export function ColorSwatches({ value, onChange, label, allowAuto = false }: ColorSwatchesProps) {
  const { t } = useI18n()
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap items-center gap-1.5">
      {allowAuto && (
        <button
          type="button"
          role="radio"
          aria-checked={value === null}
          onClick={() => onChange(null)}
          title={t('swatch.autoTitle')}
          className={cn(
            'flex size-7 items-center justify-center rounded-full border text-neutral-500 transition-all duration-300 ease-in-out',
            value === null ? 'border-neutral-900 bg-white' : 'border-neutral-200 bg-white/60 hover:border-neutral-400',
          )}
        >
          <Wand2 className="size-3.5" aria-hidden />
          <span className="sr-only">{t('swatch.auto')}</span>
        </button>
      )}
      {PASTELS.map((p) => {
        const active = value?.name === p.name
        return (
          <button
            key={p.name}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(p)}
            title={p.name}
            className={cn(
              'on-pastel flex size-7 items-center justify-center rounded-full border transition-all duration-300 ease-in-out hover:scale-110',
              active ? 'border-neutral-900' : 'border-black/5',
            )}
            style={{ backgroundColor: p.bg, color: p.ink }}
          >
            {active && <Check className="size-3.5" aria-hidden />}
            <span className="sr-only">{p.name}</span>
          </button>
        )
      })}
    </div>
  )
}
