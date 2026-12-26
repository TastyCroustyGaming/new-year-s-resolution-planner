import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { MILESTONE, notifyLaunchMilestone } from '../lib/launch-milestone'

const config = { apiKey: 'k', sender: 'team@example.com', secret: 's' }
const realFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = realFetch
})

/** One row of launch_offer, answering the few calls the function makes. */
function table(row: { taken: number; milestone_notified_at: string | null }) {
  const from = () => ({
    update(patch: Partial<typeof row>) {
      const filters: (() => boolean)[] = []
      const run = () => {
        if (!filters.every((f) => f())) return { data: [], error: null }
        Object.assign(row, patch)
        return { data: [{ taken: row.taken }], error: null }
      }
      const query = {
        gte: (_: string, min: number) => (filters.push(() => row.taken >= min), query),
        is: () => (filters.push(() => row.milestone_notified_at === null), query),
        select: async () => run(),
        eq: async () => run(),
      }
      return query
    },
  })
  return { from } as never
}

function mail(ok: boolean) {
  const sent: { to: { email: string }[]; headers?: unknown }[] = []
  globalThis.fetch = (async (_: unknown, init: { body: string }) => {
    sent.push(JSON.parse(init.body))
    return new Response(ok ? '{}' : 'no', { status: ok ? 201 : 500 })
  }) as typeof fetch
  return sent
}

test('nothing below the milestone', async () => {
  const sent = mail(true)
  assert.equal(await notifyLaunchMilestone(table({ taken: MILESTONE - 1, milestone_notified_at: null }), config), false)
  assert.equal(sent.length, 0)
})

test('one e-mail to the project address, and only one', async () => {
  const sent = mail(true)
  const db = table({ taken: MILESTONE, milestone_notified_at: null })
  assert.equal(await notifyLaunchMilestone(db, config), true)
  assert.equal(await notifyLaunchMilestone(db, config), false)
  assert.equal(sent.length, 1)
  assert.equal(sent[0].to[0].email, 'team@example.com')
  assert.equal(sent[0].headers, undefined)
})

test('a failed e-mail is tried again', async () => {
  mail(false)
  const row = { taken: 30, milestone_notified_at: null }
  await assert.rejects(notifyLaunchMilestone(table(row), config))
  assert.equal(row.milestone_notified_at, null)
})
