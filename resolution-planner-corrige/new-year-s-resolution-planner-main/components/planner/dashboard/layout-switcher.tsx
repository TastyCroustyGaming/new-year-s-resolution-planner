'use client'

import { motion } from 'motion/react'
import { LayoutList, Shapes } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useI18n } from '@/lib/i18n'

export type BoardLayout = 'list' | 'canvas'

export function LayoutSwitcher({ layout, onChange }: { layout: BoardLayout; onChange: (l: BoardLayout) => void }) {
  const { t } = useI18n()
  const options = [
    { id: 'list' as const, label: t('layout.list'), Icon: LayoutList },
    { id: 'canvas' as const, label: t('layout.canvas'), Icon: Shapes },
  ]
  return (
    <div role="group" data-tour="view-switcher" aria-label={t('layout.aria')} className="flex rounded-full border border-neutral-200/80 bg-white p-1">
      {options.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          aria-pressed={layout === id}
          onClick={() => onChange(id)}
          className={cn(
            'relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs transition-colors duration-300',
            layout === id ? 'text-white' : 'text-neutral-500 hover:text-neutral-900',
          )}
        >
          {layout === id && (
            <motion.span
              layoutId="board-layout-pill"
              className="absolute inset-0 rounded-full bg-neutral-900"
              transition={{ type: 'spring', stiffness: 400, damping: 34 }}
            />
          )}
          <Icon className="relative size-3.5" aria-hidden />
          <span className="relative">{label}</span>
        </button>
      ))}
    </div>
  )
}
