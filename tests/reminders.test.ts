import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createResolution } from '../lib/resolutions'
import { reminderEmail } from '../lib/reminders/email'
import { isDue, weekdayIn } from '../lib/reminders/schedule'
import { safeEqual, unsubscribeToken } from '../lib/reminders/token'

const monday = new Date('2027-01-04T07:00:00Z')
const tuesday = new Date('2027-01-05T07:00:00Z')
const row = { is_premium: false, reminder_day: 2, reminder_every: 1, last_reminder_at: null as string | null }

test('free accounts are reminded on Monday, premium ones on the day they chose', () => {
  assert.equal(weekdayIn(monday), 1)
  assert.equal(isDue(row, monday), true)
  assert.equal(isDue(row, tuesday), false)
  assert.equal(isDue({ ...row, is_premium: true }, monday), false)
  assert.equal(isDue({ ...row, is_premium: true }, tuesday), true)
})

test('nobody is reminded twice in a few days, and a missed week is caught up', () => {
  assert.equal(isDue({ ...row, last_reminder_at: '2027-01-02T07:00:00Z' }, monday), false)
  assert.equal(isDue({ ...row, last_reminder_at: '2026-12-28T07:00:00Z' }, monday), true)
  assert.equal(isDue({ ...row, last_reminder_at: '2026-12-27T07:00:00Z' }, tuesday), true)
})

test('a reminder every two or four weeks waits that long, and is caught up too', () => {
  const sent = (day: string) => ({ ...row, last_reminder_at: `${day}T07:00:00Z` })
  assert.equal(isDue({ ...sent('2026-12-28'), reminder_every: 2 }, monday), false)
  assert.equal(isDue({ ...sent('2026-12-21'), reminder_every: 2 }, monday), true)
  assert.equal(isDue({ ...sent('2026-12-20'), reminder_every: 2 }, tuesday), true)
  assert.equal(isDue({ ...sent('2026-12-14'), reminder_every: 4 }, monday), false)
  assert.equal(isDue({ ...sent('2026-12-07'), reminder_every: 4 }, monday), true)
})

test('what people wrote cannot inject markup into the e-mail', () => {
  const email = reminderEmail({
    lang: 'fr',
    resolutions: [createResolution('<a href="https://evil.example">clic</a>')],
    appUrl: 'https://app.example',
    unsubscribeUrl: 'https://app.example/api/reminders/unsubscribe?u=1&t=2',
  })
  assert.ok(!email.html.includes('<a href="https://evil.example"'))
  assert.ok(email.html.includes('&lt;a href='))
  assert.ok(email.html.includes('unsubscribe?u=1&amp;t=2'))
  assert.ok(email.text.includes('unsubscribe?u=1&t=2'))
})

test('a long list is cut and every language has a message', () => {
  const resolutions = Array.from({ length: 9 }, (_, i) => createResolution(`Objectif ${i}`))
  for (const lang of ['fr', 'en', 'de', 'it', 'es'] as const) {
    const email = reminderEmail({ lang, resolutions, appUrl: 'https://a.example', unsubscribeUrl: 'https://a.example/u' })
    assert.ok(email.subject && email.html.includes('Objectif 5') && !email.html.includes('Objectif 6'), lang)
  }
})

test('an unsubscribe link only works for its owner', () => {
  const token = unsubscribeToken('user-a', 'secret')
  assert.ok(safeEqual(token, unsubscribeToken('user-a', 'secret')))
  assert.ok(!safeEqual(token, unsubscribeToken('user-b', 'secret')))
  assert.ok(!safeEqual(token, unsubscribeToken('user-a', 'other')))
})
