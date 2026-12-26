'use client'

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

type Option<T> = { value: T; label: string; lang?: string }

/** Used instead of <select>, whose open list is drawn by the system and ignores the site's theme. */
export function Dropdown<T extends string | number>({
  value,
  options,
  onChange,
  label,
  icon,
  className,
}: {
  value: T
  options: readonly Option<T>[]
  onChange: (value: T) => void
  label: string
  icon?: ReactNode
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const [fromRight, setFromRight] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const current = options.find((o) => o.value === value)

  const items = () => Array.from(list.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])

  // Opens towards the side that has room, with the chosen line focused.
  useLayoutEffect(() => {
    if (!open || !list.current || !root.current) return
    setFromRight(root.current.getBoundingClientRect().left + list.current.offsetWidth > window.innerWidth - 8)
    items()
      .find((item) => item.getAttribute('aria-selected') === 'true')
      ?.focus()
  }, [open])

  useEffect(() => {
    if (!open) return
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  function close() {
    setOpen(false)
    button.current?.focus()
  }

  function choose(next: T) {
    close()
    if (next !== value) onChange(next)
  }

  function onKeyDown(e: KeyboardEvent) {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        setOpen(true)
      }
      return
    }
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      return close()
    }
    if (e.key === 'Tab') return setOpen(false)
    const all = items()
    const at = all.indexOf(document.activeElement as HTMLElement)
    const next =
      e.key === 'ArrowDown'
        ? (at + 1) % all.length
        : e.key === 'ArrowUp'
          ? (at - 1 + all.length) % all.length
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? all.length - 1
              : null
    if (next !== null) {
      e.preventDefault()
      all[next]?.focus()
    }
  }

  return (
    <div ref={root} className="relative flex shrink-0 items-center" onKeyDown={onKeyDown}>
      <button
        ref={button}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${current?.label ?? ''}`}
        onClick={() => setOpen(!open)}
        className={cn(
          'flex h-8 items-center gap-2 rounded-full border border-neutral-200/80 bg-white px-3 text-xs font-medium text-neutral-700 transition-colors duration-300 hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/20',
          className,
        )}
      >
        {icon}
        <span>{current?.label}</span>
        <ChevronDown className="size-3.5 text-neutral-400" aria-hidden />
      </button>
      {open && (
        <ul
          ref={list}
          role="listbox"
          aria-label={label}
          className={cn(
            'absolute top-full z-50 mt-1 max-h-64 min-w-full overflow-y-auto rounded-2xl border border-neutral-200 bg-white p-1 text-xs text-neutral-700 shadow-lg',
            fromRight ? 'right-0' : 'left-0',
          )}
        >
          {options.map((o) => (
            <li
              key={o.value}
              role="option"
              aria-selected={o.value === value}
              lang={o.lang}
              tabIndex={-1}
              onClick={() => choose(o.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  choose(o.value)
                }
              }}
              className="flex cursor-pointer items-center justify-between gap-4 whitespace-nowrap rounded-xl px-3 py-2 outline-none hover:bg-neutral-100 focus:bg-neutral-100 aria-selected:font-medium aria-selected:text-neutral-950"
            >
              {o.label}
              <Check className={cn('size-3.5', o.value !== value && 'invisible')} aria-hidden />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
