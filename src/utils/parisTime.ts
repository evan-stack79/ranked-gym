/** Fuseau métier Train / stats jour — calendrier Europe/Paris. */
export const PARIS_TZ = 'Europe/Paris'

type ParisParts = {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  second: number
}

function parisParts(now = new Date()): ParisParts {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: PARIS_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  })
  const bag: Record<string, string> = {}
  for (const part of fmt.formatToParts(now)) {
    if (part.type !== 'literal') bag[part.type] = part.value
  }
  return {
    year: Number(bag.year),
    month: Number(bag.month),
    day: Number(bag.day),
    hour: Number(bag.hour),
    minute: Number(bag.minute),
    second: Number(bag.second),
  }
}

/**
 * Instant dont les getters locaux (getDay/getDate/…) correspondent
 * au calendrier mural Europe/Paris — compatible `todayKey` / `getLocalWeekBounds`.
 */
export function nowInParis(now = new Date()): Date {
  const p = parisParts(now)
  return new Date(p.year, p.month - 1, p.day, p.hour, p.minute, p.second, 0)
}

/** Clé YYYY-MM-DD du jour civil à Paris. */
export function parisTodayKey(now = new Date()): string {
  const p = parisParts(now)
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`
}
