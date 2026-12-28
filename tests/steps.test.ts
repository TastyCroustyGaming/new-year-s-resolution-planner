import assert from 'node:assert/strict'
import { test } from 'node:test'
import { progressOf } from '../lib/progress'
import { createResolution } from '../lib/resolutions'
import { addStep, parseSteps, removeStep, setStep, STEPS_MAX_CHARS } from '../lib/steps'
import { existingSteps } from '../lib/coach-steps'

test('older free text reads as steps still to do', () => {
  assert.deepEqual(parseSteps('Cuisiner 4 fois\n\n- Zéro sucre\n• Marcher (10 min)'), [
    { text: 'Cuisiner 4 fois', done: false },
    { text: 'Zéro sucre', done: false },
    { text: 'Marcher (10 min)', done: false },
  ])
})

test('tick, add and remove', () => {
  let goals = addStep('', 'Courir')!
  goals = addStep(goals, '  Nager \n vite ')!
  goals = setStep(goals, 0, { done: true })
  assert.equal(goals, '✓ Courir\n• Nager vite')
  assert.equal(removeStep(goals, 0), '• Nager vite')
  assert.deepEqual(existingSteps(goals), ['Courir', 'Nager vite'])
})

test('a step being rewritten keeps its spaces and its place', () => {
  assert.equal(parseSteps(setStep('• a\n• b', 0, { text: '' }))[0].text, '')
  assert.equal(parseSteps(setStep('• a', 0, { text: 'aller au ' }))[0].text, 'aller au ')
})

test('no step beyond the limit', () => {
  assert.equal(addStep('• ' + 'x'.repeat(STEPS_MAX_CHARS - 4), 'encore'), null)
})

test('progress follows the steps, then the check-ins, and notices a delay', () => {
  const start = new Date(2027, 0, 1).getTime()
  const r = createResolution('Courir', { level: 1, timeframe: '1m', startedAt: start, checkIns: 1 })
  const half = start + 15.5 * 24 * 3600_000
  assert.deepEqual(progressOf(r, half), { ratio: 0.25, stepsDone: 0, stepsTotal: 0, target: 4, behind: 1, status: 'late' })
  assert.equal(progressOf({ ...r, goals: '✓ a\n• b' }, half).ratio, 0.5)
  assert.equal(progressOf({ ...r, checkIns: 2 }, half).status, 'ontrack')
  assert.equal(progressOf({ ...r, completed: true }, half).ratio, 1)
  assert.equal(progressOf({ ...r, timeframe: null }, half).status, 'open')
})

test('the coach never gets a step longer than it accepts', () => {
  assert.equal(existingSteps('• ' + 'a'.repeat(500))[0].length, 300)
})
