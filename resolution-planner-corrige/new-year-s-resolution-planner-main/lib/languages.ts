// Shared by the interface and the API routes: add a language here first.
export const LANG_CODES = ['fr', 'en', 'de', 'it', 'es'] as const

export type Lang = (typeof LANG_CODES)[number]

export const LANGUAGE_NAMES: Record<Lang, string> = {
  fr: 'French',
  en: 'English',
  de: 'German',
  it: 'Italian',
  es: 'Spanish',
}
