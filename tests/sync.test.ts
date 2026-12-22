import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createResolution, defaultUnlockDate } from '../lib/resolutions'
import { resolutionFields, rowToResolution } from '../lib/supabase/sync'

test('a letter opens one year later, at midnight', () => {
  const opens = new Date(defaultUnlockDate(new Date(2026, 11, 22, 18, 30).getTime()))
  assert.deepEqual(
    [opens.getFullYear(), opens.getMonth(), opens.getDate(), opens.getHours()],
    [2027, 11, 22, 0],
  )
})

test('check-ins, notes, start date and preset survive a save and a reload', () => {
  const saved = {
    ...createResolution('Courir', { level: 1, presetId: 'run' }),
    checkIns: 4,
    lastCheckInAt: Date.parse('2027-01-05T08:00:00Z'),
    notes: 'Le mardi',
    timeframe: '3m' as const,
    startedAt: Date.parse('2027-01-01T00:00:00Z'),
  }
  const row = { id: saved.id, created_at: '2027-01-01T00:00:00Z', ...resolutionFields(saved) }
  const loaded = rowToResolution(row as Parameters<typeof rowToResolution>[0])
  for (const key of ['checkIns', 'lastCheckInAt', 'notes', 'startedAt', 'presetId', 'level', 'title'] as const) {
    assert.equal(loaded[key], saved[key], key)
  }
})
