import assert from 'node:assert/strict'
import { test } from 'node:test'
import { headlineFor } from '../lib/headline'
import { LANG_CODES } from '../lib/languages'
import { ALL_PRESETS, presetLabel } from '../lib/presets'
import { createResolution } from '../lib/resolutions'

const preset = (id: string, level: 1 | 2 | 3 = 2) => {
  const p = ALL_PRESETS.find((x) => x.id === id)!
  return createResolution(presetLabel(p, 'fr'), { presetId: id, level })
}

test('the title evokes the resolutions without repeating them', () => {
  assert.equal(headlineFor([preset('sport')], 'fr'), 'Une année à plein souffle')
  assert.equal(headlineFor([preset('read', 3), preset('sport', 1)], 'fr'), 'Du souffle dans les jambes, des pages plein la tête')
  assert.equal(headlineFor([createResolution('Visiter le Japon')], 'en'), 'The horizon is waiting')
  assert.equal(headlineFor([createResolution('Arrêter de fumer')], 'fr'), 'Respirer plus librement')
  assert.equal(headlineFor([createResolution('Écrire un livre')], 'fr'), 'Donner forme à ce qui vous anime')
})

test('every suggestion has a theme, in every language, and no title is too long', () => {
  const generic = new Set(['xq', 'xr', 'xs'].map((w) => headlineFor([createResolution(w)], 'fr')))
  for (const p of ALL_PRESETS)
    for (const lang of LANG_CODES) {
      const title = headlineFor([createResolution(presetLabel(p, lang), { presetId: p.id })], lang)!
      assert.ok(!generic.has(title), `${p.id} ${lang}`)
    }
  const pairs = ALL_PRESETS.flatMap((a) => ALL_PRESETS.map((b) => [preset(a.id), preset(b.id)]))
  for (const lang of LANG_CODES)
    for (const pair of pairs) assert.ok(headlineFor(pair, lang)!.length <= 70, headlineFor(pair, lang)!)
})

test('a wish with no theme still gets a line, and nothing open gets none', () => {
  const odd = createResolution('Zzz')
  assert.ok(headlineFor([odd], 'fr'))
  assert.equal(headlineFor([odd], 'fr'), headlineFor([odd], 'fr'))
  assert.equal(headlineFor([], 'fr'), null)
  assert.equal(headlineFor([{ ...odd, completed: true }], 'fr'), null)
})

test('a word inside another one does not decide the theme', () => {
  const title = (text: string) => headlineFor([createResolution(text)], 'fr')
  assert.notEqual(title('Jouer du saxophone'), 'Lever les yeux, retrouver le monde')
  assert.equal(title('Être dans la nature'), 'Retrouver le goût du dehors')
  assert.notEqual(title('Avoir une vie intéressante'), 'Le goût de prendre soin de soi')
  assert.equal(title('Voir ma grand-mère'), 'Du temps pour ceux qui comptent')
})
