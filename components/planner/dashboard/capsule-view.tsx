'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Lock, MailOpen, Send, Trash2 } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { defaultUnlockDate, type Capsule } from '@/lib/resolutions'
import { GhostButton } from '../ghost-button'
import { ConfirmButton } from '../confirm-button'
import { SubscriberBadge } from './guide-chat'
import { formatRemaining, useNow } from './cooldown'

type CapsuleViewProps = {
  capsules: Capsule[]
  subscribed: boolean
  onAdd: (capsule: Capsule) => void
  onRemove: (id: string) => void
  onSubscribe: () => void
}

function toInputDate(ms: number) {
  const d = new Date(ms)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function CapsuleView({ capsules, subscribed, onAdd, onRemove, onSubscribe }: CapsuleViewProps) {
  const { t, formatDate } = useI18n()
  const now = useNow(60_000)
  const [text, setText] = useState('')
  const [date, setDate] = useState(() => toInputDate(defaultUnlockDate()))
  const tomorrow = toInputDate(Date.now() + 86_400_000)
  const sorted = [...capsules].sort((a, b) => a.unlockAt - b.unlockAt)

  function seal() {
    if (!text.trim()) return
    const unlockAt = subscribed ? new Date(`${date}T00:00:00`).getTime() : defaultUnlockDate()
    // An emptied date field gives no date at all.
    if (!(unlockAt >= new Date(`${tomorrow}T00:00:00`).getTime())) return
    onAdd({ id: crypto.randomUUID(), text: text.trim(), createdAt: Date.now(), unlockAt })
    setText('')
  }

  return (
    <section aria-labelledby="capsule-heading" className="flex flex-col gap-6">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-neutral-400">{t('cap.eyebrow')}</p>
        <h2 id="capsule-heading" className="mt-2 font-serif text-3xl tracking-tight text-neutral-950">
          {t('cap.title')}
        </h2>
        <p className="mt-2 max-w-prose text-sm text-neutral-500">{t('cap.desc')}</p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          seal()
        }}
        className="flex flex-col gap-4 rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-sm"
      >
        <label htmlFor="capsule-text" className="sr-only">
          {t('cap.label')}
        </label>
        <textarea
          id="capsule-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={4}
          maxLength={2000}
          placeholder={t('cap.ph')}
          className="resize-none bg-transparent font-serif text-xl leading-relaxed text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
        />
        <div className="flex flex-col gap-3 border-t border-neutral-100 pt-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="capsule-date" className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-400">
              {t('cap.date')}
              {!subscribed && <SubscriberBadge />}
            </label>
            {subscribed ? (
              <input
                id="capsule-date"
                type="date"
                required
                min={tomorrow}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="rounded-full border border-neutral-200 px-4 py-2 text-sm text-neutral-800 focus:border-neutral-400 focus:outline-none"
              />
            ) : (
              <button
                id="capsule-date"
                type="button"
                onClick={onSubscribe}
                className="text-left text-sm text-neutral-600 underline-offset-4 hover:underline"
              >
                {formatDate(defaultUnlockDate())} · {t('cap.other')}
              </button>
            )}
          </div>
          <GhostButton type="submit" variant="fill" disabled={!text.trim()} className="bg-neutral-900 text-white hover:bg-neutral-700">
            <Send className="size-4" aria-hidden />
            {t('cap.seal')}
          </GhostButton>
        </div>
      </form>

      {sorted.length > 0 && (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <AnimatePresence initial={false}>
            {sorted.map((c) => {
              const locked = c.unlockAt > now
              return (
                <motion.li
                  key={c.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col gap-3 rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-sm"
                >
                  <p className="flex items-center gap-2 text-xs text-neutral-400">
                    {locked ? <Lock className="size-3.5" aria-hidden /> : <MailOpen className="size-3.5" aria-hidden />}
                    {t(locked ? 'cap.opens' : 'cap.opened', { date: formatDate(c.unlockAt) })}
                  </p>
                  {locked ? (
                    // The text of a sealed letter is not loaded at all until its date.
                    <p className="text-xs tabular-nums text-neutral-500">
                      {t('cap.locked')}
                      {t('cap.remaining', { time: formatRemaining(c.unlockAt - now, t('cooldown.dayUnit')) })}
                    </p>
                  ) : (
                    <p className="whitespace-pre-line break-words font-serif text-lg leading-relaxed text-neutral-900">{c.text}</p>
                  )}
                  <div className="mt-auto flex items-center justify-between gap-2">
                    <p className="text-[11px] text-neutral-400">{t('cap.written', { date: formatDate(c.createdAt) })}</p>
                    <ConfirmButton
                      label={t('delete.capsule')}
                      onConfirm={() => onRemove(c.id)}
                      icon={<Trash2 className="size-3.5" aria-hidden />}
                      iconOnly
                    />
                  </div>
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ul>
      )}
    </section>
  )
}
