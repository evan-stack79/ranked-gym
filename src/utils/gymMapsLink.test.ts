import { describe, expect, it } from 'vitest'
import { buildGymMapsUrl, parseGymPlaceInput } from './gymMapsLink'

const SAMPLE_PLACE_ID = 'ChIJN1t_tDeuEmsRUsoyG83frY4'

describe('buildGymMapsUrl', () => {
  it('URL sans placeId', () => {
    expect(buildGymMapsUrl('Basic Fit Nation')).toBe(
      'https://www.google.com/maps/search/?api=1&query=Basic%20Fit%20Nation',
    )
  })

  it('URL avec placeId', () => {
    expect(buildGymMapsUrl('Basic Fit', SAMPLE_PLACE_ID)).toBe(
      `https://www.google.com/maps/search/?api=1&query=Basic%20Fit&query_place_id=${encodeURIComponent(SAMPLE_PLACE_ID)}`,
    )
  })

  it('encode espaces et « & » dans le nom', () => {
    expect(buildGymMapsUrl('  Gym A & B  ')).toBe(
      'https://www.google.com/maps/search/?api=1&query=Gym%20A%20%26%20B',
    )
  })

  it('ignore placeId null / vide', () => {
    expect(buildGymMapsUrl('Salle', null)).toBe(
      'https://www.google.com/maps/search/?api=1&query=Salle',
    )
    expect(buildGymMapsUrl('Salle', '')).toBe(
      'https://www.google.com/maps/search/?api=1&query=Salle',
    )
  })
})

describe('parseGymPlaceInput', () => {
  it('Place ID seul', () => {
    expect(parseGymPlaceInput(SAMPLE_PLACE_ID)).toEqual({
      gymPlaceId: SAMPLE_PLACE_ID,
    })
  })

  it('URL avec query_place_id', () => {
    const url = `https://www.google.com/maps/search/?api=1&query=Gym&query_place_id=${SAMPLE_PLACE_ID}`
    expect(parseGymPlaceInput(url)).toEqual({ gymPlaceId: SAMPLE_PLACE_ID })
  })

  it('URL avec q=place_id:', () => {
    const url = `https://www.google.com/maps/place/?q=place_id:${SAMPLE_PLACE_ID}`
    expect(parseGymPlaceInput(url)).toEqual({ gymPlaceId: SAMPLE_PLACE_ID })
  })

  it('lien court → null', () => {
    expect(parseGymPlaceInput('https://maps.app.goo.gl/abc123')).toEqual({
      gymPlaceId: null,
    })
  })

  it('texte vide → null', () => {
    expect(parseGymPlaceInput('')).toEqual({ gymPlaceId: null })
    expect(parseGymPlaceInput('   ')).toEqual({ gymPlaceId: null })
  })
})
