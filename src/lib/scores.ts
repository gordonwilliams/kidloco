import { supabase } from './supabase'

export interface ScoreEntry {
  routeId: string
  driverName: string
  score: number
  stars: number
  /** ISO date string. */
  date: string
}

const KEY = 'kidloco.scores.v1'
const PROFILE_KEY = 'kidloco.profile.v1'

export interface DriverProfile {
  name: string
  emoji: string
}

export function loadProfile(): DriverProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY)
    if (raw) {
      const p = JSON.parse(raw) as DriverProfile
      if (p.name) return { name: p.name, emoji: p.emoji || '🚂' }
    }
  } catch {
    /* ignore */
  }
  return { name: '', emoji: '🚂' }
}

export function saveProfile(profile: DriverProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
  } catch {
    /* ignore */
  }
}

/** Keep driver names short and safe: letters/numbers/spaces, max 16 chars. */
export function cleanDriverName(name: string): string {
  return name.replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16)
}

function loadLocalScores(): ScoreEntry[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as ScoreEntry[]
  } catch {
    /* ignore */
  }
  return []
}

export function localLeaderboard(routeId: string, limit = 10): ScoreEntry[] {
  return loadLocalScores()
    .filter((s) => s.routeId === routeId)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
}

export function bestLocalScore(routeId: string): ScoreEntry | null {
  return localLeaderboard(routeId, 1)[0] ?? null
}

/**
 * Save a score: always to localStorage; also to Supabase when configured.
 * Returns where it landed so the UI can say so honestly.
 */
export async function saveScore(
  entry: ScoreEntry,
): Promise<'local+shared' | 'local'> {
  try {
    const all = loadLocalScores()
    all.push(entry)
    localStorage.setItem(KEY, JSON.stringify(all.slice(-200)))
  } catch {
    /* ignore */
  }
  if (supabase) {
    const { error } = await supabase.from('scores').insert({
      route_id: entry.routeId,
      driver_name: entry.driverName,
      score: entry.score,
      stars: entry.stars,
    })
    if (!error) return 'local+shared'
  }
  return 'local'
}

/**
 * Leaderboard for a route: shared Supabase board when configured and
 * reachable, otherwise this device's local board.
 */
export async function fetchLeaderboard(
  routeId: string,
  limit = 10,
): Promise<{ entries: ScoreEntry[]; shared: boolean }> {
  if (supabase) {
    const { data, error } = await supabase
      .from('scores')
      .select('route_id, driver_name, score, stars, created_at')
      .eq('route_id', routeId)
      .order('score', { ascending: false })
      .limit(limit)
    if (!error && data) {
      return {
        shared: true,
        entries: data.map((r) => ({
          routeId: r.route_id as string,
          driverName: r.driver_name as string,
          score: r.score as number,
          stars: r.stars as number,
          date: r.created_at as string,
        })),
      }
    }
  }
  return { entries: localLeaderboard(routeId, limit), shared: false }
}
