import { api as generatedApi } from '../../convex/_generated/api'
import { getConvex, isConvexConfigured } from '../lib/convex'
import { getConvexSessionToken } from './convexAuthService'

const api = generatedApi as any

export type MyGym = {
  gymName: string
  gymPlaceId: string | null
}

async function requireToken(): Promise<string> {
  if (!isConvexConfigured()) throw new Error('CONVEX_NOT_CONFIGURED')
  const token = await getConvexSessionToken()
  if (!token) throw new Error('AUTH_SESSION_MISSING')
  return token
}

export async function fetchMyGym(): Promise<MyGym | null> {
  const sessionToken = await requireToken()
  return (await getConvex().query(api.gymCrowd.getMyGym, {
    sessionToken,
  })) as MyGym | null
}

export async function saveMyGym(gymName: string, gymPlaceId: string | null): Promise<void> {
  const sessionToken = await requireToken()
  await getConvex().mutation(api.gymCrowd.setGym, {
    sessionToken,
    gymName,
    gymPlaceId,
  })
}

export async function fetchGymCrowd(): Promise<number | null> {
  const sessionToken = await requireToken()
  const result = (await getConvex().query(api.gymCrowd.getGymCrowd, {
    sessionToken,
  })) as { activeCount: number | null }
  return result.activeCount
}

export async function setMyGymPresence(active: boolean): Promise<void> {
  const sessionToken = await requireToken()
  await getConvex().mutation(api.gymCrowd.setGymPresence, {
    sessionToken,
    active,
  })
}
