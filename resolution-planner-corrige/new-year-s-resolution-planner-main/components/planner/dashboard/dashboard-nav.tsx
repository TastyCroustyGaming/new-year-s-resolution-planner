'use client'

import { useState } from 'react'
import { BarChart3, Eye, LayoutGrid, Mail, Menu, Settings2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useI18n, type TKey } from '@/lib/i18n'

export type DashboardView = 'resolutions' | 'vision' | 'bilan' | 'settings'

const ITEMS: { view: DashboardView; label: TKey; icon: typeof Eye }[] = [
  { view: 'resolutions', label: 'nav.resolutions', icon: LayoutGrid },
  { view: 'vision', label: 'nav.vision', icon: Mail },
  { view: 'bilan', label: 'nav.bilan', icon: BarChart3 },
  { view: 'settings', label: 'nav.settings', icon: Settings2 },
]

export function DashboardNav({ view, onChange }: { view: DashboardView; onChange: (view: DashboardView) => void }) {
  const { t } = useI18n()
  const [expanded, setExpanded] = useState(false)

  return (
    <nav
      aria-label={t('nav.aria')}
      className={cn(
        'shrink-0 rounded-3xl border border-neutral-200/80 bg-white/80 p-2 shadow-sm backdrop-blur transition-all duration-300 ease-in-out lg:sticky lg:top-8',
        expanded ? 'lg:w-52' : 'lg:w-14',
      )}
    >
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        aria-expanded={expanded}
        aria-label={expanded ? t('nav.collapse') : t('nav.expand')}
        className="hidden size-10 items-center justify-center rounded-full text-neutral-500 transition-all duration-300 ease-in-out hover:bg-neutral-100 hover:text-neutral-900 lg:flex"
      >
        <Menu className="size-4" aria-hidden />
      </button>
      <ul className="flex gap-1 overflow-x-auto lg:mt-2 lg:flex-col">
        {ITEMS.map(({ view: item, label, icon: Icon }) => {
          const active = view === item
          return (
            <li key={item} className="shrink-0">
              <button
                type="button"
                onClick={() => onChange(item)}
                aria-current={active ? 'page' : undefined}
                title={expanded ? undefined : t(label)}
                className={cn(
                  'flex h-10 w-full items-center gap-3 rounded-full px-3 text-sm transition-all duration-300 ease-in-out',
                  active ? 'bg-neutral-900 text-white' : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900',
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden />
                <span className={cn('whitespace-nowrap', !expanded && 'lg:sr-only')}>{t(label)}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
