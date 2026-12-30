import { useMemo, useState } from 'react'
import {
  ROUTES,
  approxTripMinutes,
  hasEstimatedStops,
  type KidLocoRoute,
} from './routes'
import {
  bestLocalScore,
  cleanDriverName,
  loadProfile,
  saveProfile,
  type DriverProfile,
} from './lib/scores'
import DriveScreen from './components/DriveScreen'
import Leaderboard from './components/Leaderboard'

type View =
  | { kind: 'home' }
  | { kind: 'drive'; route: KidLocoRoute; run: number }
  | { kind: 'credits' }

const AVATARS = ['🚂', '🚆', '🚄', '🚃', '🦘', '🐨', '⭐', '🌈']
const NAME_IDEAS = ['Captain Toot', 'Driver Daisy', 'Speedy Sam', 'Conductor Coco', 'Turbo Tim']

export default function App() {
  const [view, setView] = useState<View>({ kind: 'home' })
  const [profile, setProfile] = useState<DriverProfile>(() => loadProfile())
  const [nameDraft, setNameDraft] = useState(profile.name)
  const [countryFilter, setCountryFilter] = useState<string>('All')
  const [boardRouteId, setBoardRouteId] = useState<string>(
    ROUTES.find((r) => !r.comingSoon)?.id ?? '',
  )

  const countries = useMemo(
    () => ['All', ...Array.from(new Set(ROUTES.map((r) => r.countryLabel)))],
    [],
  )
  const visibleRoutes = ROUTES.filter(
    (r) => countryFilter === 'All' || r.countryLabel === countryFilter,
  )
  const boardRoute = ROUTES.find((r) => r.id === boardRouteId && !r.comingSoon)

  const saveName = (name: string, emoji = profile.emoji) => {
    const clean = cleanDriverName(name)
    const next = { name: clean, emoji }
    setProfile(next)
    setNameDraft(clean)
    saveProfile(next)
  }

  const startDrive = (route: KidLocoRoute) => {
    if (!profile.name) {
      // Friendly nudge: pick a driver name first (saved on this device only).
      document.getElementById('driver-name')?.focus()
      document.getElementById('driver-card')?.scrollIntoView({ behavior: 'smooth' })
      return
    }
    setView({ kind: 'drive', route, run: Date.now() })
    window.scrollTo({ top: 0 })
  }

  if (view.kind === 'drive') {
    return (
      <DriveScreen
        key={`${view.route.id}-${view.run}`}
        route={view.route}
        driverName={profile.name || 'Driver'}
        onExit={() => setView({ kind: 'home' })}
        onRestart={() => setView({ kind: 'drive', route: view.route, run: Date.now() })}
      />
    )
  }

  if (view.kind === 'credits') {
    return (
      <main className="page">
        <button className="btn btn-ghost" onClick={() => setView({ kind: 'home' })}>
          ← Back
        </button>
        <h1>🛡️ Credits &amp; Safety</h1>
        <section className="card">
          <h2>For grown-ups</h2>
          <ul className="plain-list">
            <li>
              <strong>No chat, no messages, no accounts.</strong> KidLoco has no way for
              anyone to contact your child.
            </li>
            <li>
              <strong>Almost no personal data.</strong> The only thing saved is a made-up
              "driver name" (please don't use a real full name), kept on this device —
              and, if the shared leaderboard is switched on, that driver name plus score
              and stars. No email, no location, no photos.
            </li>
            <li>
              <strong>Real videos, embedded the official way.</strong> Routes use real
              driver's-view YouTube videos through YouTube's own player. The Blue
              Mountains route is used with its creator's explicit permission; the other
              routes use videos whose uploaders have left YouTube embedding switched on
              (checked 31 December 2026), which is not the same as explicit permission —
              a route will be removed if embedding is switched off or a creator asks.
              Plays count as views on the creator's channel, the player's own controls
              and title stay visible, and nothing is drawn over the video.
            </li>
            <li>
              <strong>Some station times are estimates.</strong> On routes marked
              "station times estimated", the game's idea of where each station is may
              not line up exactly with the video yet.
            </li>
            <li>
              <strong>Sound is pretend.</strong> The video is muted; horns and engine
              sounds are made by the game.
            </li>
            <li>
              Tapping a creator link goes to YouTube, which has its own rules — supervise
              as you normally would.
            </li>
          </ul>
        </section>
        <section className="card">
          <h2>🎥 Video credits</h2>
          <ul className="plain-list">
            {ROUTES.filter((r) => r.creatorName).map((r) => (
              <li key={r.id}>
                {r.emoji} {r.title} ({r.from} → {r.to}) — video by{' '}
                <a href={r.creatorUrl} target="_blank" rel="noreferrer">
                  {r.creatorName}
                </a>
                {r.consent === 'explicit'
                  ? ' (used with the creator’s permission)'
                  : ' (embedding allowed by the uploader)'}
                {hasEstimatedStops(r) ? ' · station times estimated' : ''}. Thank you!
              </li>
            ))}
          </ul>
          <p className="muted">
            KidLoco is a fan-made kids' game and is not affiliated with any railway or
            with YouTube. Always stay safe around real trains: stand behind the yellow
            line and never play on tracks.
          </p>
        </section>
      </main>
    )
  }

  return (
    <main className="page">
      <header className="hero">
        <div className="hero-train" aria-hidden="true">
          🚂💨
        </div>
        <h1>KidLoco</h1>
        <p className="tagline">Drive a real train from the driver's seat!</p>
        <p className="hero-sub">
          Pick a route, press POWER, stop at every station, and earn your stars ⭐
        </p>
      </header>

      <section className="card" id="driver-card" aria-label="Your driver">
        <h2>
          {profile.emoji} {profile.name ? `Driver ${profile.name}` : 'Who is driving today?'}
        </h2>
        <div className="avatar-row" role="radiogroup" aria-label="Pick your picture">
          {AVATARS.map((a) => (
            <button
              key={a}
              role="radio"
              aria-checked={profile.emoji === a}
              className={`avatar-btn${profile.emoji === a ? ' avatar-on' : ''}`}
              onClick={() => saveName(profile.name || nameDraft, a)}
            >
              {a}
            </button>
          ))}
        </div>
        <div className="row">
          <input
            id="driver-name"
            className="name-input"
            value={nameDraft}
            maxLength={16}
            placeholder="Your driver name (made-up is best!)"
            onChange={(e) => setNameDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') saveName(nameDraft)
            }}
          />
          <button className="btn btn-big btn-power" onClick={() => saveName(nameDraft)}>
            Save
          </button>
        </div>
        {!profile.name && (
          <p className="muted small">
            Need an idea?{' '}
            {NAME_IDEAS.map((n) => (
              <button key={n} className="chip" onClick={() => saveName(n)}>
                {n}
              </button>
            ))}
          </p>
        )}
        <p className="muted small">
          Your driver name is saved on this device only. No account, no chat, no
          personal details.
        </p>
      </section>

      <h2 className="section-title">🗺️ Pick your route</h2>
      <div className="chip-row" role="tablist" aria-label="Filter by country">
        {countries.map((c) => (
          <button
            key={c}
            role="tab"
            aria-selected={countryFilter === c}
            className={`chip chip-big${countryFilter === c ? ' chip-on' : ''}`}
            onClick={() => setCountryFilter(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="route-grid">
        {visibleRoutes.map((route) => {
          const best = route.comingSoon ? null : bestLocalScore(route.id)
          return (
            <article
              key={route.id}
              className={`route-card${route.comingSoon ? ' route-soon' : ''}`}
              style={{ borderTopColor: route.colour }}
            >
              <div className="route-emoji" aria-hidden="true">
                {route.emoji}
              </div>
              <h3>{route.title}</h3>
              <p className="route-places">
                {route.from} → {route.to}
              </p>
              <p className="muted small">
                {route.countryLabel} · {route.trainName}
              </p>
              <p>{route.description}</p>
              {route.stops.length > 0 && (
                <p className="muted small">
                  🚉 {route.stops.map((s) => s.name).join(' · ')} · ⏱️ about{' '}
                  {approxTripMinutes(route)} minutes
                </p>
              )}
              {hasEstimatedStops(route) && (
                <p className="muted small">
                  🧭 Station times on this route are estimated — we're still checking
                  them, so stops might not line up exactly yet!
                </p>
              )}
              {best && (
                <p className="best-score">
                  Your best: ⭐ {best.score} ({'⭐'.repeat(best.stars)})
                </p>
              )}
              {route.comingSoon ? (
                <button className="btn btn-big" disabled>
                  🔜 Coming soon
                </button>
              ) : (
                <>
                  <button
                    className="btn btn-big btn-power btn-drive"
                    onClick={() => startDrive(route)}
                  >
                    ▶️ DRIVE!
                  </button>
                  <p className="muted small">
                    🎥 Video by{' '}
                    <a href={route.creatorUrl} target="_blank" rel="noreferrer">
                      {route.creatorName}
                    </a>
                  </p>
                </>
              )}
            </article>
          )
        })}
      </div>

      {boardRoute && (
        <>
          <h2 className="section-title">🏆 Leaderboard</h2>
          <div className="chip-row">
            {ROUTES.filter((r) => !r.comingSoon).map((r) => (
              <button
                key={r.id}
                className={`chip chip-big${boardRouteId === r.id ? ' chip-on' : ''}`}
                onClick={() => setBoardRouteId(r.id)}
              >
                {r.emoji} {r.from} → {r.to}
              </button>
            ))}
          </div>
          <Leaderboard route={boardRoute} />
        </>
      )}

      <footer className="footer">
        <button className="btn btn-ghost" onClick={() => setView({ kind: 'credits' })}>
          🛡️ Credits &amp; Safety (for grown-ups)
        </button>
        <p className="muted small">
          Tip: turn your phone sideways when driving! 📱↔️ · Stay safe around real
          trains — always behind the yellow line.
        </p>
      </footer>
    </main>
  )
}
