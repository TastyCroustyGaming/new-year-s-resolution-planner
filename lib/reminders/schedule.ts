export const REMINDER_TIME_ZONE = 'Europe/Zurich'
/** Free accounts are reminded on Monday (0 is Sunday). Premium accounts choose their day. */
export const DEFAULT_REMINDER_DAY = 1

const DAY = 24 * 60 * 60_000
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
/** Nobody gets two reminders within this time, even after changing their day. */
export const MIN_GAP = 5 * DAY
/** Weeks between two reminders. */
export const REMINDER_INTERVALS = [1, 2, 4] as const

export function weekdayIn(date: Date, timeZone = REMINDER_TIME_ZONE) {
  return WEEKDAYS.indexOf(new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short' }).format(date))
}

export type ReminderRow = {
  is_premium: boolean
  reminder_day: number
  reminder_every: number
  last_reminder_at: string | null
}

export function isDue(row: ReminderRow, now: Date) {
  const since = row.last_reminder_at ? now.getTime() - Date.parse(row.last_reminder_at) : null
  const interval = row.reminder_every * 7 * DAY
  if (since !== null && since < interval - 2 * DAY) return false
  // A reminder missed on its day (outage, daily sending limit) goes out on a following run.
  if (since !== null && since > interval + DAY / 2) return true
  return weekdayIn(now) === (row.is_premium ? row.reminder_day : DEFAULT_REMINDER_DAY)
}
