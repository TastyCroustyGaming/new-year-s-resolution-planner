import type { Resolution } from './resolutions'

const MAX = 48

const tidy = (title: string) => title.trim().replace(/[\s.,;:!]+$/, '')

function clip(text: string) {
  if (text.length <= MAX) return text
  const cut = text.slice(0, MAX - 1)
  const space = cut.lastIndexOf(' ')
  return `${(space > MAX / 2 ? cut.slice(0, space) : cut).trimEnd()}…`
}

/** What the board's title names: the most important open resolution, and the next one if both fit. */
export function headlineGoals(resolutions: Resolution[]) {
  const [first, second] = resolutions
    .filter((r) => !r.completed && r.level !== 4 && tidy(r.title))
    .sort((a, b) => (a.level ?? 2) - (b.level ?? 2))
    .map((r) => tidy(r.title))
  if (!first) return null
  // A separator rather than "and": what people wrote keeps its capitals in every language.
  const both = second ? `${first} · ${second}` : null
  return both && both.length <= MAX ? both : clip(first)
}
