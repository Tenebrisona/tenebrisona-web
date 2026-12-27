/** Who runs from whom: the investigators flee, or they are the ones who hunt. */
export const CHASE_ROLES = ['flee', 'pursue'] as const
export type ChaseRole = (typeof CHASE_ROLES)[number]

/** Where the chase happens. It chooses the timbre of everything in it. */
export const CHASE_STYLES = ['foot', 'vehicle', 'underground', 'cosmic'] as const
export type ChaseStyle = (typeof CHASE_STYLES)[number]

/** In locations of the route, from who hunts to who flees: 1 is within reach. */
export const CHASE_DISTANCES = [1, 2, 3, 4, 5] as const
export type ChaseDistance = (typeof CHASE_DISTANCES)[number]

export const CHASE_OUTCOMES = ['escaped', 'caught', 'aborted'] as const
export type ChaseOutcome = (typeof CHASE_OUTCOMES)[number]

/** What the music does when a chase starts. */
export const CHASE_MUSIC_MODES = ['keep', 'playlist', 'track'] as const
export type ChaseMusicMode = (typeof CHASE_MUSIC_MODES)[number]
