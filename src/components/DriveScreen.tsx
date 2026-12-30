import { useCallback, useEffect, useRef, useState } from 'react'
import {
  hasEstimatedStops,
  rankForStars,
  starsForScore,
  type KidLocoRoute,
} from '../routes'
import { loadYouTubeApi, YT_STATE, type YTPlayer } from '../lib/youtube'
import { sound } from '../lib/sound'
import { saveScore } from '../lib/scores'

/**
 * Drive screen.
 *
 * Model (simplified, honest): the video timestamp IS the train's position.
 * Station stops are known timestamps; the speedo shows
 * baseSpeedKmh × playbackRate. POWER raises the playback rate in notches,
 * BRAKE lowers it, notch 0 pauses. That's plain play/pause/setPlaybackRate
 * through the IFrame API — no seeking during play, no seek-loops, no
 * reloading, and NOTHING is drawn over the player rectangle: every control
 * and readout lives outside it (below on portrait, beside on landscape).
 * The video stays muted; horn/engine/door sounds are simulated (WebAudio).
 *
 * Forgiving stops: braking to a halt within ±20 video-seconds of a station
 * counts as stopping there (closer = more points). Stopping early is fine —
 * just power up again. Rolling past a station costs a few points, never
 * ends the game.
 */

const RATES = [0, 0.5, 1, 1.5, 2] // power notch 0..4 → playback rate
const STOP_WINDOW_SEC = 20
const HORN_POINT_CAP = 50

type Phase = 'loading' | 'atStation' | 'driving' | 'stopped' | 'finished' | 'error'

interface Props {
  route: KidLocoRoute
  driverName: string
  onExit: () => void
  onRestart: () => void
}

export default function DriveScreen({ route, driverName, onExit, onRestart }: Props) {
  const playerSlotRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<YTPlayer | null>(null)

  const [phase, setPhase] = useState<Phase>('loading')
  const [notch, setNotch] = useState(0)
  const [doorsOpen, setDoorsOpen] = useState(false)
  const [score, setScore] = useState(0)
  const [time, setTime] = useState(route.startSec)
  const [targetIdx, setTargetIdx] = useState(0)
  const [message, setMessage] = useState(
    `Welcome aboard, Driver ${driverName}! Open the doors at ${route.stops[0]?.name}.`,
  )
  const [events, setEvents] = useState<string[]>([])
  const [muted, setMuted] = useState(false)
  const [savedWhere, setSavedWhere] = useState<string | null>(null)
  const [completed, setCompleted] = useState(false)

  // Refs mirror state for the polling interval / player callbacks.
  const phaseRef = useRef(phase)
  phaseRef.current = phase
  const notchRef = useRef(notch)
  notchRef.current = notch
  const targetRef = useRef(targetIdx)
  targetRef.current = targetIdx
  const scoreRef = useRef(score)
  scoreRef.current = score
  const doorsScoredRef = useRef<Set<string>>(new Set())
  const hornPointsRef = useRef(0)
  const lastHornRef = useRef(0)
  const savedRef = useRef(false)

  const addScore = useCallback((points: number, label: string) => {
    setScore((s) => Math.max(0, s + points))
    setEvents((e) => [`${points >= 0 ? '+' : ''}${points} ${label}`, ...e].slice(0, 4))
  }, [])

  const finish = useCallback(
    (didComplete: boolean, extraPoints = 0) => {
      if (phaseRef.current === 'finished') return
      let finalScore = scoreRef.current + extraPoints
      if (didComplete) {
        finalScore += 200
        setScore(finalScore)
        setEvents((e) => ['+200 Finished the trip! 🎉', ...e].slice(0, 4))
      }
      setCompleted(didComplete)
      setPhase('finished')
      setNotch(0)
      sound.stopEngine()
      playerRef.current?.pauseVideo()
      setMessage(
        didComplete
          ? `You made it to ${route.to}! Great driving, ${driverName}!`
          : `Trip ended. Well done, ${driverName}!`,
      )
      if (!savedRef.current && finalScore > 0) {
        savedRef.current = true
        const stars = starsForScore(route, finalScore)
        void saveScore({
          routeId: route.id,
          driverName,
          score: finalScore,
          stars,
          date: new Date().toISOString(),
        }).then((where) =>
          setSavedWhere(
            where === 'local+shared'
              ? 'Score saved to the shared leaderboard! 🏆'
              : 'Score saved on this device. 🏆',
          ),
        )
      }
    },
    [route, driverName],
  )
  const finishRef = useRef(finish)
  finishRef.current = finish

  /** Braking to a halt: did we stop at the target station? */
  const checkArrival = useCallback(
    (t: number) => {
      const target = route.stops[targetRef.current]
      if (!target) return false
      const diff = Math.abs(t - target.atSec)
      if (diff > STOP_WINDOW_SEC) return false
      const points = diff <= 5 ? 300 : diff <= 12 ? 200 : 100
      const label =
        diff <= 5
          ? `Perfect stop at ${target.name}! 🌟`
          : diff <= 12
            ? `Great stop at ${target.name}!`
            : `You stopped at ${target.name}!`
      addScore(points, label)
      setPhase('atStation')
      setDoorsOpen(false)
      setMessage(`We're at ${target.name}! Open the doors 🚪`)
      sound.chime()
      return true
    },
    [route, addScore],
  )
  const checkArrivalRef = useRef(checkArrival)
  checkArrivalRef.current = checkArrival

  // --- Create the YouTube player (once per mount; parent remounts to restart)
  useEffect(() => {
    let destroyed = false
    const slot = playerSlotRef.current
    if (!slot) return
    const mount = document.createElement('div')
    mount.id = `kidloco-player-${Math.random().toString(36).slice(2)}`
    slot.appendChild(mount)

    loadYouTubeApi()
      .then((YT) => {
        if (destroyed) return
        playerRef.current = new YT.Player(mount.id, {
          videoId: route.youtubeId,
          playerVars: {
            start: route.startSec,
            controls: 1, // player's own controls/title stay visible
            rel: 0,
            playsinline: 1,
            mute: 1, // game sound is simulated; video stays muted
          },
          events: {
            onReady: (e) => {
              e.target.mute()
              if (!destroyed) setPhase('atStation')
            },
            onError: () => {
              if (!destroyed) {
                setPhase('error')
                setMessage('Oh no — the video could not load. Check your internet and try again.')
              }
            },
          },
        })
      })
      .catch(() => {
        if (!destroyed) {
          setPhase('error')
          setMessage('Oh no — the video could not load. Check your internet and try again.')
        }
      })

    return () => {
      destroyed = true
      sound.stopEngine()
      try {
        playerRef.current?.destroy()
      } catch {
        /* ignore */
      }
      playerRef.current = null
      slot.innerHTML = ''
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.id])

  // --- Poll position (read-only). Timestamp = position.
  useEffect(() => {
    const id = window.setInterval(() => {
      const player = playerRef.current
      if (!player || phaseRef.current === 'loading' || phaseRef.current === 'finished') return
      let t: number
      let state: number
      try {
        t = player.getCurrentTime()
        state = player.getPlayerState()
      } catch {
        return
      }
      setTime(t)

      // If the driver used the player's own pause/play buttons, sync the desk.
      if (state === YT_STATE.PAUSED && notchRef.current > 0 && phaseRef.current === 'driving') {
        setNotch(0)
        sound.stopEngine()
        if (!checkArrivalRef.current(t)) setPhase('stopped')
        return
      }
      if (state === YT_STATE.PLAYING && notchRef.current === 0 && phaseRef.current === 'stopped') {
        setNotch(2)
      }

      // Rolled past the target station without stopping?
      const target = route.stops[targetRef.current]
      if (
        target &&
        phaseRef.current === 'driving' &&
        t > target.atSec + STOP_WINDOW_SEC
      ) {
        addScore(-50, `Missed ${target.name} 😮`)
        setMessage(`Oops, we rolled past ${target.name}! Next stop coming up.`)
        if (targetRef.current >= route.stops.length - 1) {
          finishRef.current(false)
          return
        }
        setTargetIdx(targetRef.current + 1)
      }

      if (t >= route.endSec) finishRef.current(targetRef.current >= route.stops.length - 1)
    }, 250)
    return () => window.clearInterval(id)
  }, [route, addScore])

  const applyNotch = (next: number) => {
    const player = playerRef.current
    setNotch(next)
    sound.setEngine(route.trainType, next)
    if (!player) return
    if (next === 0) {
      player.pauseVideo()
    } else {
      player.setPlaybackRate(RATES[next])
      player.playVideo()
    }
  }

  const onPower = () => {
    if (phase === 'loading' || phase === 'finished' || phase === 'error') return
    if (doorsOpen) {
      setMessage('Close the doors first! 🚪')
      sound.doorBeep(false)
      return
    }
    if (phase === 'atStation') {
      setMessage('All aboard! Off we go! 🚆💨')
    }
    setPhase('driving')
    applyNotch(Math.min(4, notch + 1))
  }

  const onBrake = () => {
    if (phase !== 'driving' && phase !== 'stopped') return
    const next = Math.max(0, notch - 1)
    applyNotch(next)
    if (next === 0) {
      const t = playerRef.current?.getCurrentTime() ?? time
      if (!checkArrival(t)) {
        setPhase('stopped')
        const target = route.stops[targetIdx]
        setMessage(
          target
            ? `Stopped. ${target.name} is still ahead — press POWER to keep going!`
            : 'Stopped.',
        )
      }
    } else {
      setMessage('Slowing down… 🐢')
    }
  }

  const onDoors = () => {
    if (phase !== 'atStation') {
      setMessage('Doors only open at a station! 🚉')
      return
    }
    const station = route.stops[targetIdx]
    if (!doorsOpen) {
      setDoorsOpen(true)
      sound.doorBeep(true)
      const key = `open-${targetIdx}`
      if (!doorsScoredRef.current.has(key)) {
        doorsScoredRef.current.add(key)
        // Starting station: doors points too (it's part of the job!)
        addScore(50, `Doors open at ${station?.name} 🚪`)
      }
      setMessage(
        targetIdx >= route.stops.length - 1
          ? 'Last stop! Everyone off — then close the doors to finish.'
          : 'Passengers on and off… close the doors when ready!',
      )
    } else {
      setDoorsOpen(false)
      sound.doorBeep(false)
      const key = `close-${targetIdx}`
      let awarded = 0
      if (!doorsScoredRef.current.has(key)) {
        doorsScoredRef.current.add(key)
        awarded = 50
        addScore(50, `Doors closed at ${station?.name} ✅`)
      }
      if (targetIdx >= route.stops.length - 1) {
        // Pass the just-awarded points explicitly: score state hasn't
        // re-rendered yet, so scoreRef doesn't include them.
        finish(true, awarded)
        return
      }
      setTargetIdx(targetIdx + 1)
      setPhase('stopped')
      setMessage(
        `Doors closed! Press POWER to drive to ${route.stops[targetIdx + 1]?.name}.`,
      )
    }
  }

  const onHorn = () => {
    sound.horn(route.trainType, phase === 'atStation' || phase === 'stopped')
    const now = Date.now()
    if (now - lastHornRef.current > 3000 && hornPointsRef.current < HORN_POINT_CAP) {
      lastHornRef.current = now
      hornPointsRef.current += 10
      addScore(10, 'Toot toot! 📣')
    }
    setMessage('TOOT TOOT! 📣')
  }

  const toggleMute = () => {
    const next = !muted
    setMuted(next)
    sound.setMuted(next)
    if (!next) sound.setEngine(route.trainType, notch)
  }

  const target = route.stops[targetIdx]
  const speed = Math.round(route.baseSpeedKmh * RATES[notch])
  const secsToTarget = target ? Math.max(0, target.atSec - time) : 0
  const metresToTarget = Math.round((secsToTarget * route.baseSpeedKmh) / 3.6)
  const prevStop = route.stops[Math.max(0, targetIdx - 1)]
  const legProgress =
    target && prevStop && target.atSec > prevStop.atSec
      ? Math.min(1, Math.max(0, (time - prevStop.atSec) / (target.atSec - prevStop.atSec)))
      : phase === 'atStation'
        ? 1
        : 0
  const stars = starsForScore(route, score)

  return (
    <div className="drive-layout">
      <div className="drive-main">
        <div className="drive-head">
          <button className="btn btn-ghost" onClick={onExit}>
            ← Routes
          </button>
          <div className="drive-title">
            {route.emoji} {route.from} → {route.to}
          </div>
          <button className="btn btn-ghost" onClick={toggleMute} aria-label="Toggle sound">
            {muted ? '🔇 Sound off' : '🔊 Sound on'}
          </button>
        </div>

        {/*
          The player rectangle. NOTHING is positioned over this element —
          no badges, no buttons, no text. All controls are in .desk below /
          beside it. Keep it that way (YouTube Developer Policies).
        */}
        <div className="player-wrap">
          <div className="player-slot" ref={playerSlotRef} />
        </div>
        <p className="credit-line">
          🎥 Driver's-view video by{' '}
          <a href={route.creatorUrl} target="_blank" rel="noreferrer">
            {route.creatorName}
          </a>{' '}
          — watch &amp; subscribe on YouTube!
        </p>
        {hasEstimatedStops(route) && (
          <p className="credit-line">
            🧭 Station times on this route are estimated, so a stop might not line up
            exactly with the video yet.
          </p>
        )}

        <div className="message-bar" role="status">
          {phase === 'loading' ? 'Loading your train… 🚂' : message}
        </div>

        {phase === 'finished' && (
          <section className="card debrief" aria-label="Trip results">
            <h2>{completed ? '🎉 Trip Complete!' : '🚆 Trip Over'}</h2>
            <div className="stars" aria-label={`${stars} out of 3 stars`}>
              {'⭐'.repeat(stars)}
              {'☆'.repeat(3 - stars)}
            </div>
            <p className="rank">{rankForStars(stars)}</p>
            <p className="final-score">
              Driver {driverName}: <strong>{score} points</strong>
            </p>
            {savedWhere && <p className="muted">{savedWhere}</p>}
            <div className="row">
              <button className="btn btn-big btn-power" onClick={onRestart}>
                🔁 Drive Again
              </button>
              <button className="btn btn-big" onClick={onExit}>
                🗺️ Pick a Route
              </button>
            </div>
          </section>
        )}
      </div>

      {/* Driver's desk — completely outside the player rectangle. */}
      <aside className="desk" aria-label="Driver controls">
        <div className="desk-readouts">
          <div className="readout">
            <span className="readout-label">Speed</span>
            <span className="readout-value">{speed} km/h</span>
          </div>
          <div className="readout">
            <span className="readout-label">Score</span>
            <span className="readout-value">⭐ {score}</span>
          </div>
          <div className="readout readout-wide">
            <span className="readout-label">
              {phase === 'atStation' ? 'Now at' : 'Next station'}
            </span>
            <span className="readout-value">
              {target
                ? phase === 'atStation'
                  ? `🚉 ${target.name}`
                  : `🚉 ${target.name} · ${metresToTarget >= 1000 ? `${(metresToTarget / 1000).toFixed(1)} km` : `${metresToTarget} m`}`
                : '🏁 End of line'}
            </span>
            <div className="progress-track" aria-hidden="true">
              <div
                className="progress-fill"
                style={{ width: `${Math.round(legProgress * 100)}%` }}
              />
              <span className="progress-train" style={{ left: `${Math.round(legProgress * 100)}%` }}>
                🚆
              </span>
            </div>
            <div className="station-dots">
              {route.stops.map((s, i) => (
                <span
                  key={s.name}
                  className={
                    i < targetIdx || (i === targetIdx && phase === 'atStation')
                      ? 'dot dot-done'
                      : i === targetIdx
                        ? 'dot dot-next'
                        : 'dot'
                  }
                  title={s.name}
                >
                  ●<small>{s.name}</small>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="notch-meter" aria-label={`Power notch ${notch} of 4`}>
          {[1, 2, 3, 4].map((n) => (
            <span key={n} className={notch >= n ? 'notch notch-on' : 'notch'} />
          ))}
          <span className="notch-label">
            {notch === 0 ? 'Stopped' : `Power ${notch}`}
          </span>
        </div>

        <div className="desk-buttons">
          <button
            className="btn btn-huge btn-power"
            onClick={onPower}
            disabled={phase === 'loading' || phase === 'finished' || phase === 'error'}
          >
            ⚡ POWER
          </button>
          <button
            className="btn btn-huge btn-brake"
            onClick={onBrake}
            disabled={phase !== 'driving' && phase !== 'stopped'}
          >
            🛑 BRAKE
          </button>
          <button
            className={`btn btn-huge btn-doors${doorsOpen ? ' btn-doors-open' : ''}`}
            onClick={onDoors}
            disabled={phase !== 'atStation'}
          >
            🚪 {doorsOpen ? 'CLOSE DOORS' : 'DOORS'}
          </button>
          <button className="btn btn-huge btn-horn" onClick={onHorn}>
            📣 HORN
          </button>
        </div>

        <p className="desk-hint">
          {phase === 'atStation'
            ? doorsOpen
              ? 'Close the doors, then POWER!'
              : 'Open the DOORS for passengers!'
            : phase === 'driving'
              ? secsToTarget < 25 && target
                ? `${target.name} is close — BRAKE to stop at the platform!`
                : 'POWER to go faster, BRAKE for stations.'
              : phase === 'stopped'
                ? 'Press POWER to get rolling!'
                : ' '}
        </p>

        {events.length > 0 && (
          <ul className="events" aria-label="Recent points">
            {events.map((e, i) => (
              <li key={`${e}-${i}`}>{e}</li>
            ))}
          </ul>
        )}

        {phase !== 'finished' && phase !== 'loading' && (
          <button className="btn btn-ghost btn-end" onClick={() => finish(false)}>
            🏁 End trip
          </button>
        )}
      </aside>
    </div>
  )
}
