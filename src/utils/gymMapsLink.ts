const PLACE_ID_ALONE = /^ChIJ[A-Za-z0-9_-]{10,}$/

/**
 * URL Google Maps Search pour une salle, avec placeId optionnel.
 */
export function buildGymMapsUrl(gymName: string, gymPlaceId?: string | null): string {
  const query = encodeURIComponent(gymName.trim())
  let url = `https://www.google.com/maps/search/?api=1&query=${query}`
  if (gymPlaceId) {
    url += `&query_place_id=${encodeURIComponent(gymPlaceId)}`
  }
  return url
}

/**
 * Extrait un Place ID Google depuis un collage (ID seul, URL maps, ou q=place_id:…).
 * Les liens courts maps.app.goo.gl ne sont pas résolus (aucun appel réseau).
 */
export function parseGymPlaceInput(raw: string): { gymPlaceId: string | null } {
  const trimmed = raw.trim()
  if (!trimmed) {
    return { gymPlaceId: null }
  }

  if (PLACE_ID_ALONE.test(trimmed)) {
    return { gymPlaceId: trimmed }
  }

  // Liens courts : pas de résolution réseau
  if (/maps\.app\.goo\.gl/i.test(trimmed) || /goo\.gl\/maps/i.test(trimmed)) {
    return { gymPlaceId: null }
  }

  let url: URL
  try {
    url = new URL(trimmed)
  } catch {
    return { gymPlaceId: null }
  }

  const queryPlaceId = url.searchParams.get('query_place_id')
  if (queryPlaceId) {
    return { gymPlaceId: queryPlaceId }
  }

  for (const key of ['q', 'query'] as const) {
    const value = url.searchParams.get(key)
    if (!value) continue
    const match = value.match(/place_id:([A-Za-z0-9_-]+)/)
    if (match?.[1]) {
      return { gymPlaceId: match[1] }
    }
  }

  return { gymPlaceId: null }
}
