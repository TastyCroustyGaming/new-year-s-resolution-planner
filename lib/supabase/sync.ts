import type { SupabaseClient, User } from '@supabase/supabase-js'
import {
  DEFAULT_COLOR_RULES,
  PASTELS,
  endDate,
  type Capsule,
  type ColorRules,
  type Frequency,
  type Level,
  type Pastel,
  type Resolution,
  type Timeframe,
} from '@/lib/resolutions'
import type { Lang } from '@/lib/languages'

export type Profile = {
  email: string | null
  fullName: string | null
  avatarUrl: string | null
  isPremium: boolean
  colorRules: ColorRules
  banner: string | null
  /** Asked to be told when Premium opens. */
  premiumInterest: boolean
  /** Weekly e-mail reminder: off until asked for. */
  remindersEnabled: boolean
  /** 0 is Sunday. Only Premium accounts choose it. */
  reminderDay: number
  /** In weeks: 1, 2 or 4. */
  reminderEvery: number
  reminderLang: Lang
}

export const GUEST_PROFILE: Profile = {
  email: null,
  fullName: null,
  avatarUrl: null,
  isPremium: false,
  colorRules: DEFAULT_COLOR_RULES,
  banner: null,
  premiumInterest: false,
  remindersEnabled: false,
  reminderDay: 1,
  reminderEvery: 1,
  reminderLang: 'fr',
}

const PENDING_KEY = 'vizion:pending-sync'
// The default title, in each language, is not one the person wrote.
const DEFAULT_BANNERS = [
  'Ne perdez pas de vue vos rêves',
  'Keep your dreams in sight',
  'Verlieren Sie Ihre Träume nicht aus den Augen',
]
const CANVAS_UNSET = 100

const PASTEL_HEX: Record<string, string> = {
  'Soft Sage': '#E3EFE8',
  'Muted Lavender': '#EAE6F5',
  'Warm Blush': '#F9E4E4',
  'Sky Mist': '#E1EFF7',
  'Pale Amber': '#FAF0DC',
  'Peach Sorbet': '#FBE7DC',
  'Mint Frost': '#DFF5F0',
  'Dusty Rose': '#F4E1EB',
  'Periwinkle Blue': '#E3E8FA',
  'Warm Sand': '#F2ECE4',
  'Pistachio Cream': '#EBF3DC',
  'Lilac Haze': '#F3E5F5',
}

const TIMEFRAME_TO_DB: Record<Timeframe, string> = { '1m': '1_month', '3m': '3_months', '6m': '6_months', '12m': '1_year' }
const TIMEFRAME_FROM_DB = Object.fromEntries(Object.entries(TIMEFRAME_TO_DB).map(([k, v]) => [v, k])) as Record<
  string,
  Timeframe
>

type ResolutionRow = {
  id: string
  title: string
  initial_prompt: string | null
  specific_goals: string | null
  importance: number
  color: string
  has_custom_color: boolean
  timeframe: string | null
  tracking_frequency: Frequency
  last_checkin_at: string | null
  canvas_x: number
  canvas_y: number
  is_completed: boolean
  is_debriefed: boolean
  check_ins: number
  notes: string | null
  started_at: string | null
  preset_id: string | null
  created_at: string
}

type FutureNoteRow = { id: string; unlock_date: string; created_at: string }

type ProfileRow = {
  email: string | null
  full_name: string | null
  avatar_url: string | null
  is_premium: boolean
  custom_banner_text: string | null
  color_rules: Record<string, string> | null
  premium_interest_at: string | null
  email_reminders_enabled: boolean
  reminder_day: number
  reminder_every: number
  reminder_lang: Lang
}

function pastelToHex(p: Pastel) {
  return PASTEL_HEX[p.name] ?? (/^#[0-9a-f]{6}$/i.test(p.bg) ? p.bg : PASTEL_HEX['Soft Sage'])
}

function hexToPastel(hex: string): Pastel {
  const match = PASTELS.find((p) => PASTEL_HEX[p.name]?.toLowerCase() === hex.toLowerCase())
  return match ?? { name: 'Custom', bg: hex, ink: 'var(--color-card-ink)' }
}

export function toDateString(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function fromDateString(s: string) {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d).getTime()
}

export function resolutionFields(r: Resolution) {
  const end = endDate(r)
  return {
    title: (r.title.trim() || r.text.trim() || 'Résolution').slice(0, 200),
    initial_prompt: r.text.slice(0, 2000) || null,
    specific_goals: r.goals.slice(0, 5000) || null,
    importance: r.level ?? 3,
    color: pastelToHex(r.customPastel ?? r.pastel),
    has_custom_color: r.customPastel !== null,
    timeframe: r.timeframe ? TIMEFRAME_TO_DB[r.timeframe] : null,
    end_date: end ? toDateString(end) : null,
    tracking_frequency: r.frequency,
    canvas_x: r.canvasX ?? CANVAS_UNSET,
    canvas_y: r.canvasY ?? CANVAS_UNSET,
    is_completed: r.completed,
    is_debriefed: r.debriefed,
    check_ins: r.checkIns,
    last_checkin_at: r.lastCheckInAt === null ? null : new Date(r.lastCheckInAt).toISOString(),
    notes: r.notes.slice(0, 5000) || null,
    started_at: new Date(r.startedAt).toISOString(),
    preset_id: r.presetId,
  }
}

export function rowToResolution(row: ResolutionRow): Resolution {
  const pastel = hexToPastel(row.color)
  const canvasUnset = row.canvas_x === CANVAS_UNSET && row.canvas_y === CANVAS_UNSET
  return {
    id: row.id,
    text: row.initial_prompt ?? row.title,
    title: row.title,
    pastel,
    customPastel: row.has_custom_color ? pastel : null,
    x: 0,
    y: 0,
    level: row.importance as Level,
    timeframe: row.timeframe ? (TIMEFRAME_FROM_DB[row.timeframe] ?? null) : null,
    startedAt: Date.parse(row.started_at ?? row.created_at),
    frequency: row.tracking_frequency,
    lastCheckInAt: row.last_checkin_at ? Date.parse(row.last_checkin_at) : null,
    completed: row.is_completed,
    debriefed: row.is_debriefed,
    notes: row.notes ?? '',
    goals: row.specific_goals ?? '',
    presetId: row.preset_id,
    canvasX: canvasUnset ? null : row.canvas_x,
    canvasY: canvasUnset ? null : row.canvas_y,
    checkIns: row.check_ins,
  }
}

export function capsuleFields(c: Capsule) {
  return { content: c.text.slice(0, 10000), unlock_date: toDateString(new Date(c.unlockAt)) }
}

function rowToCapsule(row: FutureNoteRow, text: string): Capsule {
  return { id: row.id, text, createdAt: Date.parse(row.created_at), unlockAt: fromDateString(row.unlock_date) }
}

function rowToProfile(row: ProfileRow | null): Profile {
  if (!row) return GUEST_PROFILE
  const rules = { ...DEFAULT_COLOR_RULES }
  for (const level of [1, 2, 3, 4] as Level[]) {
    const hex = row.color_rules?.[String(level)]
    if (hex) rules[level] = hexToPastel(hex)
  }
  return {
    email: row.email,
    fullName: row.full_name,
    avatarUrl: row.avatar_url,
    isPremium: row.is_premium,
    colorRules: rules,
    banner: row.custom_banner_text && !DEFAULT_BANNERS.includes(row.custom_banner_text) ? row.custom_banner_text : null,
    premiumInterest: row.premium_interest_at !== null,
    remindersEnabled: row.email_reminders_enabled,
    reminderDay: row.reminder_day,
    reminderEvery: row.reminder_every ?? 1,
    reminderLang: row.reminder_lang,
  }
}

export function profileFields(patch: Partial<Profile>) {
  return {
    ...(patch.colorRules && {
      color_rules: Object.fromEntries(Object.entries(patch.colorRules).map(([k, p]) => [k, pastelToHex(p)])),
    }),
    ...('banner' in patch && { custom_banner_text: patch.banner?.slice(0, 200) || null }),
    ...('premiumInterest' in patch && { premium_interest_at: patch.premiumInterest ? new Date().toISOString() : null }),
    ...('remindersEnabled' in patch && {
      email_reminders_enabled: patch.remindersEnabled,
      // Kept as a proof of when the person asked for it.
      reminders_consent_at: patch.remindersEnabled ? new Date().toISOString() : null,
    }),
    ...(patch.reminderDay !== undefined && { reminder_day: patch.reminderDay }),
    ...(patch.reminderEvery !== undefined && { reminder_every: patch.reminderEvery }),
    ...(patch.reminderLang && { reminder_lang: patch.reminderLang }),
  }
}

type Pending = { resolutions: Resolution[]; capsules: Capsule[]; guestId?: string }

export function clearPending() {
  localStorage.removeItem(PENDING_KEY)
}

export function stashPending(pending: Pending) {
  // An older stash would bring back what has been deleted since.
  if (pending.resolutions.length === 0 && pending.capsules.length === 0) return clearPending()
  localStorage.setItem(PENDING_KEY, JSON.stringify(pending))
}

function readPending(): Pending | null {
  try {
    const raw = localStorage.getItem(PENDING_KEY)
    return raw ? (JSON.parse(raw) as Pending) : null
  } catch {
    return null
  }
}

async function migratePending(supabase: SupabaseClient, userId: string) {
  const pending = readPending()
  if (!pending) return

  // Signing in to another account than the guest one: the guest rows already use these ids.
  if (pending.guestId && pending.guestId !== userId) {
    pending.resolutions = pending.resolutions.map((r) => ({ ...r, id: crypto.randomUUID() }))
    pending.capsules = pending.capsules.map((c) => ({ ...c, id: crypto.randomUUID() }))
    delete pending.guestId
    localStorage.setItem(PENDING_KEY, JSON.stringify(pending))
  }

  const tomorrow = new Date()
  tomorrow.setHours(0, 0, 0, 0)
  tomorrow.setDate(tomorrow.getDate() + 1)
  // A sealed capsule whose text was not loaded stays on the account that already has it.
  const notes = pending.capsules.filter((c) => c.text && c.unlockAt >= tomorrow.getTime())

  // Rows that the database refuses are kept for a later try; the others go in.
  async function insert<T>(table: string, items: T[], row: (item: T) => object) {
    const write = (list: T[]) =>
      supabase.from(table).upsert(
        list.map((item) => ({ ...row(item), user_id: userId })),
        { onConflict: 'id', ignoreDuplicates: true },
      )
    if (!items.length || !(await write(items)).error) return []
    const refused: T[] = []
    for (const item of items) {
      const { error } = await write([item])
      if (error) {
        console.error('[vizion] pending item not saved', error)
        refused.push(item)
      }
    }
    return refused
  }

  const resolutions = await insert('resolutions', pending.resolutions, (r) => ({ id: r.id, ...resolutionFields(r) }))
  const capsules = await insert('future_notes', notes, (c) => ({ id: c.id, ...capsuleFields(c) }))
  if (resolutions.length || capsules.length) {
    localStorage.setItem(PENDING_KEY, JSON.stringify({ ...pending, resolutions, capsules }))
  } else clearPending()
}

/** The text of the capsules that are open, or of all of them for an export. */
export async function capsuleTexts(supabase: SupabaseClient, userId: string, includeSealed = false) {
  let query = supabase.from('future_notes').select('id,content').eq('user_id', userId)
  if (!includeSealed) query = query.lte('unlock_date', toDateString(new Date()))
  const { data, error } = await query.returns<{ id: string; content: string }[]>()
  if (error) throw error
  return new Map<string, string>((data ?? []).map((n): [string, string] => [n.id, n.content]))
}

export type AccountData = { profile: Profile; resolutions: Resolution[]; capsules: Capsule[] }

export async function syncAccount(supabase: SupabaseClient, user: User): Promise<AccountData> {
  const userId = user.id
  // A guest keeps the stash for the real sign-in. A failure here must not hide what the account already holds.
  if (!user.is_anonymous) {
    await migratePending(supabase, userId).catch((error) => console.error('[vizion] pending items failed', error))
  }

  const [profile, resolutions, notes, texts] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).maybeSingle<ProfileRow>(),
    supabase.from('resolutions').select('*').eq('user_id', userId).order('created_at').returns<ResolutionRow[]>(),
    supabase
      .from('future_notes')
      .select('id,unlock_date,created_at')
      .eq('user_id', userId)
      .order('unlock_date')
      .returns<FutureNoteRow[]>(),
    capsuleTexts(supabase, userId),
  ])
  if (profile.error) throw profile.error
  if (resolutions.error) throw resolutions.error
  if (notes.error) throw notes.error

  return {
    profile: rowToProfile(profile.data),
    resolutions: (resolutions.data ?? []).map(rowToResolution),
    capsules: (notes.data ?? []).map((n) => rowToCapsule(n, texts.get(n.id) ?? '')),
  }
}
