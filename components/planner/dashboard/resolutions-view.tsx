'use client'

import { useState } from 'react'
import { LayoutGroup, motion } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useI18n } from '@/lib/i18n'
import { ALL_LEVELS, effectivePastel, type ColorRules, type Level, type Resolution } from '@/lib/resolutions'
import { ResolutionCard } from './resolution-card'

type Filter = 'all' | Level
type Sort = 'asc' | 'desc'

type ResolutionsViewProps = {
  resolutions: Resolution[]
  colorRules: ColorRules
  selectedId: string | null
  onSelect: (id: string) => void
  onUpdate: (id: string, patch: Partial<Resolution>) => void
  onRequestAdvice: (id: string) => void
}

export function ResolutionsView({ resolutions, colorRules, selectedId, onSelect, onUpdate, onRequestAdvice }: ResolutionsViewProps) {
  const { t } = useI18n()
  const [filter, setFilter] = useState<Filter>('all')
  const [sort, setSort] = useState<Sort>('asc')

  const levels = ALL_LEVELS.filter((l) => filter === 'all' || l === filter)
  const ordered = sort === 'asc' ? levels : [...levels].reverse()

  return (
    <section aria-labelledby="resolutions-heading" className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 id="resolutions-heading" className="font-serif text-2xl tracking-tight text-neutral-950">
          {t('rv.title')}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label={t('rv.filterAria')} className="flex rounded-full border border-neutral-200/80 bg-white p-1">
            {(['all', 1, 2, 3, 4] as Filter[]).map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={cn(
                  'rounded-full px-3 py-1.5 text-xs transition-all duration-300 ease-in-out',
                  filter === f ? 'bg-neutral-900 text-white' : 'text-neutral-500 hover:text-neutral-900',
                )}
              >
                {f === 'all' ? t('rv.all') : f === 4 ? t('rv.tasks') : t(`level.${f}.title`)}
              </button>
            ))}
          </div>
          <label className="relative flex items-center">
            <span className="sr-only">{t('rv.sortAria')}</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="appearance-none rounded-full border border-neutral-200/80 bg-white py-2 pl-4 pr-9 text-xs text-neutral-700 transition-all duration-300 ease-in-out hover:border-neutral-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/20"
            >
              <option value="asc">{t('rv.sortAsc')}</option>
              <option value="desc">{t('rv.sortDesc')}</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 size-3.5 text-neutral-400" aria-hidden />
          </label>
        </div>
      </div>

      <LayoutGroup>
        {ordered.map((level) => {
          const items = resolutions.filter((r) => r.level === level)
          if (items.length === 0) return null
          return (
            <motion.div layout key={level} className="flex flex-col gap-3">
              <p className="flex items-baseline gap-2 text-xs uppercase tracking-[0.2em] text-neutral-400">
                {t(`level.${level}.title`)}
                <span className="normal-case tracking-normal text-neutral-500">· {t(`level.${level}.label`)}</span>
              </p>
              <div className="grid gap-3 xl:grid-cols-2">
                {items.map((r) => (
                  <ResolutionCard
                    key={r.id}
                    resolution={r}
                    pastel={effectivePastel(r, colorRules)}
                    selected={r.id === selectedId}
                    onSelect={() => onSelect(r.id)}
                    onToggleComplete={() => onUpdate(r.id, { completed: !r.completed })}
                    onRequestAdvice={() => onRequestAdvice(r.id)}
                  />
                ))}
              </div>
            </motion.div>
          )
        })}
        {ordered.every((level) => !resolutions.some((r) => r.level === level)) && (
          <p className="rounded-3xl border border-dashed border-neutral-200 bg-white/60 p-10 text-center text-sm text-neutral-400">
            {t('rv.empty')}
          </p>
        )}
      </LayoutGroup>
    </section>
  )
}
