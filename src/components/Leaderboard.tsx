import { useEffect, useState } from 'react'
import type { KidLocoRoute } from '../routes'
import { fetchLeaderboard, type ScoreEntry } from '../lib/scores'

export default function Leaderboard({ route }: { route: KidLocoRoute }) {
  const [entries, setEntries] = useState<ScoreEntry[]>([])
  const [shared, setShared] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    fetchLeaderboard(route.id).then((res) => {
      if (cancelled) return
      setEntries(res.entries)
      setShared(res.shared)
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [route.id])

  const medals = ['🥇', '🥈', '🥉']

  return (
    <section className="card leaderboard" aria-label={`Leaderboard for ${route.title}`}>
      <h3>
        🏆 Top Drivers — {route.from} to {route.to}
      </h3>
      <p className="muted small">
        {shared
          ? 'Shared leaderboard — drivers from everywhere!'
          : 'Scores saved on this device.'}
      </p>
      {loading ? (
        <p>Loading…</p>
      ) : entries.length === 0 ? (
        <p>No scores yet. Be the first driver on the board! 🚂</p>
      ) : (
        <ol className="board-list">
          {entries.map((e, i) => (
            <li key={`${e.driverName}-${e.date}-${i}`}>
              <span className="board-rank">{medals[i] ?? `${i + 1}.`}</span>
              <span className="board-name">{e.driverName}</span>
              <span className="board-stars" aria-label={`${e.stars} stars`}>
                {'⭐'.repeat(e.stars)}
              </span>
              <span className="board-score">{e.score}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
