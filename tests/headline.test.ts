import assert from 'node:assert/strict'
import { test } from 'node:test'
import { headlineGoals } from '../lib/headline'
import { createResolution } from '../lib/resolutions'

test('the title names the most important open resolutions', () => {
  const later = createResolution('Lire plus.', { level: 3 })
  const first = createResolution('Courir 5 km', { level: 1 })
  assert.equal(headlineGoals([later, first]), 'Courir 5 km · Lire plus')
  assert.equal(headlineGoals([later, { ...first, completed: true }]), 'Lire plus')
})

test('long titles are kept short and there is nothing to say without a goal', () => {
  const long = createResolution('Apprendre à cuisiner des plats du monde entier avec mes amis chaque dimanche')
  const goals = headlineGoals([long, createResolution('Lire')])!
  assert.ok(goals.length <= 48 && goals.endsWith('…'), goals)
  assert.equal(headlineGoals([]), null)
  assert.equal(headlineGoals([createResolution('Acheter du pain', { level: 4 })]), null)
})
