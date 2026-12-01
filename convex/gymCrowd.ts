import { v } from 'convex/values'
import { mutation, query, type MutationCtx, type QueryCtx } from './_generated/server'
import { assertUserOwnership, requireSessionUser } from './lib/auth'

/** Même durée que `CHECK_IN_TTL_MS` dans `src/services/lobbyStorage.ts`. */
const GYM_PRESENCE_TTL_MS = 3 * 60 * 60 * 1000

const PLACE_ID_RE = /^[A-Za-z0-9_-]{10,300}$/

const myGymValidator = v.object({
  gymName: v.string(),
  gymPlaceId: v.union(v.string(), v.null()),
})

export function gymKeyFor(name: string, placeId?: string | null): string {
  if (placeId) return `place:${placeId}`
  return `name:${name.trim().toLowerCase()}`
}

async function findProfile(ctx: QueryCtx | MutationCtx, userId: string) {
  return ctx.db
    .query('profiles')
    .withIndex('by_userId', (q) => q.eq('userId', userId))
    .first()
}

async function findPresence(ctx: QueryCtx | MutationCtx, userId: string) {
  return ctx.db
    .query('gym_presence')
    .withIndex('by_userId', (q) => q.eq('userId', userId))
    .first()
}

async function deletePresenceForUser(ctx: MutationCtx, userId: string) {
  const row = await findPresence(ctx, userId)
  if (row) {
    assertUserOwnership(row.userId, userId)
    await ctx.db.delete(row._id)
  }
}

export const getMyGym = query({
  args: { sessionToken: v.string() },
  returns: v.union(myGymValidator, v.null()),
  handler: async (ctx, args) => {
    const user = await requireSessionUser(ctx, args.sessionToken)
    const profile = await findProfile(ctx, user.userId)
    if (!profile) return null
    assertUserOwnership(profile.userId, user.userId)
    const gymName = profile.gymName?.trim()
    if (!gymName) return null
    return {
      gymName,
      gymPlaceId: profile.gymPlaceId ?? null,
    }
  },
})

export const setGym = mutation({
  args: {
    sessionToken: v.string(),
    gymName: v.string(),
    gymPlaceId: v.optional(v.union(v.string(), v.null())),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireSessionUser(ctx, args.sessionToken)
    const profile = await findProfile(ctx, user.userId)
    if (!profile) throw new Error('PROFILE_NOT_FOUND')
    assertUserOwnership(profile.userId, user.userId)

    const trimmed = args.gymName.trim()
    const now = Date.now()

    if (!trimmed) {
      await ctx.db.patch(profile._id, {
        gymName: undefined,
        gymPlaceId: undefined,
        updatedAt: now,
      })
      await deletePresenceForUser(ctx, user.userId)
      return null
    }

    if (trimmed.length < 1 || trimmed.length > 60) {
      throw new Error('GYM_NAME_INVALID')
    }

    const rawPlaceId = args.gymPlaceId ?? null
    const gymPlaceId =
      typeof rawPlaceId === 'string' && PLACE_ID_RE.test(rawPlaceId) ? rawPlaceId : undefined

    await ctx.db.patch(profile._id, {
      gymName: trimmed,
      gymPlaceId,
      updatedAt: now,
    })

    const presence = await findPresence(ctx, user.userId)
    if (presence) {
      assertUserOwnership(presence.userId, user.userId)
      await ctx.db.patch(presence._id, {
        gymKey: gymKeyFor(trimmed, gymPlaceId ?? null),
      })
    }

    return null
  },
})

export const setGymPresence = mutation({
  args: {
    sessionToken: v.string(),
    active: v.boolean(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await requireSessionUser(ctx, args.sessionToken)
    const profile = await findProfile(ctx, user.userId)
    if (!profile) throw new Error('PROFILE_NOT_FOUND')
    assertUserOwnership(profile.userId, user.userId)

    const gymName = profile.gymName?.trim()
    const shouldBeActive =
      args.active && Boolean(gymName) && profile.isGhostModeEnabled === false

    if (!shouldBeActive) {
      await deletePresenceForUser(ctx, user.userId)
      return null
    }

    const now = Date.now()
    const gymKey = gymKeyFor(gymName!, profile.gymPlaceId ?? null)
    const expiresAt = now + GYM_PRESENCE_TTL_MS
    const existing = await findPresence(ctx, user.userId)
    if (existing) {
      assertUserOwnership(existing.userId, user.userId)
      await ctx.db.patch(existing._id, {
        gymKey,
        expiresAt,
        // startedAt conservé
      })
    } else {
      await ctx.db.insert('gym_presence', {
        userId: user.userId,
        gymKey,
        startedAt: now,
        expiresAt,
      })
    }
    return null
  },
})

export const getGymCrowd = query({
  args: { sessionToken: v.string() },
  returns: v.object({
    activeCount: v.union(v.number(), v.null()),
  }),
  handler: async (ctx, args) => {
    const user = await requireSessionUser(ctx, args.sessionToken)
    const profile = await findProfile(ctx, user.userId)
    if (!profile) return { activeCount: null }
    assertUserOwnership(profile.userId, user.userId)

    const gymName = profile.gymName?.trim()
    if (!gymName) return { activeCount: null }

    const gymKey = gymKeyFor(gymName, profile.gymPlaceId ?? null)
    const now = Date.now()
    const rows = await ctx.db
      .query('gym_presence')
      .withIndex('by_gymKey_expiresAt', (q) => q.eq('gymKey', gymKey).gt('expiresAt', now))
      .take(100)

    let activeCount = 0
    for (const row of rows) {
      if (row.userId === user.userId) continue
      activeCount += 1
    }
    return { activeCount }
  },
})
