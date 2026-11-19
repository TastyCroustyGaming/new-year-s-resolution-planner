const MAX_CHARS = 160
const MAX_LINES = 4

export function goalsPreview(goals: string) {
  const lines = goals
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .filter((line, i, all) => line !== '' || (i > 0 && all[i - 1] !== ''))
  let text = lines.slice(0, MAX_LINES).join('\n').trim()
  const truncated = lines.length > MAX_LINES || text.length > MAX_CHARS
  if (text.length > MAX_CHARS) text = text.slice(0, MAX_CHARS).trimEnd()
  return truncated ? `${text}…` : text
}
