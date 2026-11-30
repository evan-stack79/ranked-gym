/** Estimation par plages horaires fixes, pas une donnée réelle d'affluence. */

import type { GymCrowdLevel } from '../components/training/GymCrowdCardUI'

/** Lundi–vendredi : 17h00–20h59 */
const WEEKDAY_POINTE_START = 17
const WEEKDAY_POINTE_END = 21

/** Lundi–vendredi : 7h00–8h59, 12h00–13h59, 21h00–21h59 */
const WEEKDAY_MOYENNE_RANGES: ReadonlyArray<readonly [number, number]> = [
  [7, 9],
  [12, 14],
  [21, 22],
]

/** Samedi–dimanche : 10h00–12h59 */
const WEEKEND_MOYENNE_START = 10
const WEEKEND_MOYENNE_END = 13

function hourInRange(hour: number, start: number, endExclusive: number): boolean {
  return hour >= start && hour < endExclusive
}

/**
 * Niveau d'affluence estimé selon le jour et l'heure locale de `date`.
 * Utilise `getDay()` / `getHours()` (heure locale), pas UTC.
 */
export function getGymCrowdLevel(date: Date): GymCrowdLevel {
  const day = date.getDay() // 0 = dimanche … 6 = samedi
  const hour = date.getHours()
  const isWeekend = day === 0 || day === 6

  if (isWeekend) {
    if (hourInRange(hour, WEEKEND_MOYENNE_START, WEEKEND_MOYENNE_END)) {
      return 'moyenne'
    }
    return 'calme'
  }

  if (hourInRange(hour, WEEKDAY_POINTE_START, WEEKDAY_POINTE_END)) {
    return 'pointe'
  }

  for (const [start, endExclusive] of WEEKDAY_MOYENNE_RANGES) {
    if (hourInRange(hour, start, endExclusive)) {
      return 'moyenne'
    }
  }

  return 'calme'
}
