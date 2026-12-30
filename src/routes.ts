/**
 * KidLoco route catalogue — 8 playable routes.
 *
 * Source data: ROUTES.md (researched/verified 2026-12-31). Every video
 * returned HTTP 200 from YouTube's oEmbed endpoint at check time, meaning
 * the uploader currently allows embedding. That is NOT explicit consent:
 * only Barrie's Blue Mountains route has the creator's explicit consent
 * on record (see `consent` per route). The other seven are
 * 'embed-allowed-only' — re-check oEmbed periodically, and drop a route
 * if it returns 401/403 or the creator asks.
 *
 * HOW TO ADD A ROUTE (the whole point — many routes, many countries):
 * 1. Prefer getting the video creator's permission first; at minimum,
 *    verify embedding is allowed (oEmbed 200) and record which it is in
 *    `consent`. Plays stay views on the creator's channel either way.
 * 2. Watch the driver's-view video and note the timestamp (in seconds)
 *    when the train is stopped at each station platform. That timestamp
 *    IS the train's position — see DriveScreen for the model. If a
 *    timestamp is a guess rather than observed/chapter-derived, mark
 *    the stop `estimated: true`; the UI tells drivers it may not line
 *    up exactly, and it must be calibrated by watching the embed.
 * 3. Add an entry below. No other code changes needed: picker, drive
 *    screen, scoring, sounds (by trainType) and leaderboard all read
 *    from here.
 *
 * COMPLIANCE (YouTube Developer Policies — do not break):
 * - Nothing is ever drawn over the YouTube player rectangle.
 * - Playback is plain play / pause / setPlaybackRate via the IFrame API.
 * - No seek-loops, no forced reloads, no hiding the player's own
 *   controls, title or branding. The video is muted; all game sound is
 *   simulated.
 * - Creator credit + channel link are shown outside the player.
 */

export type TrainType = 'electric' | 'diesel' | 'steam'

/**
 * 'explicit' = creator said yes (only Barrie so far).
 * 'embed-allowed-only' = oEmbed returned 200 on 2026-12-31, i.e. the
 * uploader allows embedding; no explicit consent was sought or given.
 */
export type RouteConsent = 'explicit' | 'embed-allowed-only'

export interface RouteStop {
  name: string
  /** Video timestamp (seconds) when the train is at this platform/stop. */
  atSec: number
  /**
   * True when atSec is a placeholder estimate, not observed or taken
   * from the video's chapters/description. Needs calibration by
   * watching the embed; the UI flags routes that have estimated stops.
   */
  estimated?: boolean
}

export interface KidLocoRoute {
  id: string
  title: string
  from: string
  to: string
  country: string
  /** Short flag/label shown on the card, e.g. "🇦🇺 Australia". */
  countryLabel: string
  trainName: string
  trainType: TrainType
  /** Emoji shown on the card / desk. */
  emoji: string
  /** Card accent colour (CSS colour). */
  colour: string
  description: string
  /** YouTube video id (the bit after watch?v=). Empty = coming soon. */
  youtubeId: string
  creatorName: string
  creatorUrl: string
  consent: RouteConsent
  /** Video timestamp (seconds) where the drive starts (first platform). */
  startSec: number
  /** Video timestamp (seconds) where the drive ends. */
  endSec: number
  /**
   * Suggested cruising playback rate from ROUTES.md, chosen so the kid
   * section runs roughly 9–13 minutes. YouTube's IFrame API caps
   * playbackRate at 2×, so values above 2 (Puffing Billy, Durango)
   * effectively cruise at the POWER notch maximum of 2×.
   */
  suggestedRate: number
  /**
   * Typical speed of the real train in the footage, km/h (approximate).
   * The speedo shows baseSpeedKmh × playbackRate (simplified model —
   * the footage itself is the ground truth for position).
   */
  baseSpeedKmh: number
  stops: RouteStop[]
  comingSoon?: boolean
}

export const ROUTES: KidLocoRoute[] = [
  {
    // Id kept from the original single-route build so existing local /
    // leaderboard scores for this route are not orphaned.
    // (ROUTES.md calls this route "blue-mountains".)
    id: 'katoomba-lawson-vset',
    title: 'Blue Mountains Adventure',
    from: 'Katoomba',
    to: 'Lawson',
    country: 'Australia',
    countryLabel: '🇦🇺 Australia',
    trainName: 'V-Set (Blue Mountains train)',
    trainType: 'electric',
    emoji: '🚆',
    colour: '#2e9be6',
    description:
      'Drive a V-Set down through the Blue Mountains! Stop at every station, open the doors, and toot the horn.',
    youtubeId: 'MqE3WeD1vMg',
    creatorName: 'Train Spotting with Barrie',
    creatorUrl: 'https://www.youtube.com/@trainspottingwithbarrie',
    consent: 'explicit',
    // Start on the platform at Katoomba (53:23). ROUTES.md endSec is
    // Lawson itself (71:23); +45s buffer so the trip does not
    // auto-finish before the doors game at the last stop.
    startSec: 3203,
    endSec: 4283 + 45,
    suggestedRate: 2,
    baseSpeedKmh: 60,
    stops: [
      { name: 'Katoomba', atSec: 3203 },
      { name: 'Leura', atSec: 3425 },
      { name: 'Wentworth Falls', atSec: 3773 },
      { name: 'Bullaburra', atSec: 4109 },
      { name: 'Lawson', atSec: 4283 },
    ],
  },
  {
    id: 'puffing-billy',
    title: 'Puffing Billy Steam',
    from: 'Belgrave',
    to: 'Menzies Creek',
    country: 'Australia',
    countryLabel: '🇦🇺 Australia',
    trainName: 'Puffing Billy steam train',
    trainType: 'steam',
    emoji: '🚂',
    colour: '#e65c2e',
    description:
      'Chuff through the tall trees on a real steam train, over the famous trestle bridge!',
    youtubeId: 'FB5cEYYvvnE',
    creatorName: 'Driver667',
    creatorUrl: 'https://www.youtube.com/@driver667',
    consent: 'embed-allowed-only',
    startSec: 30,
    endSec: 1560,
    suggestedRate: 3,
    baseSpeedKmh: 25,
    // ALL estimated (ROUTES.md) — calibrate by watching the embed.
    stops: [
      { name: 'Belgrave', atSec: 30, estimated: true },
      { name: 'Selby', atSec: 480, estimated: true },
      { name: 'Menzies Creek', atSec: 1500, estimated: true },
    ],
  },
  {
    id: 'glacier-express',
    title: 'Glacier Express, Swiss Alps',
    from: 'St. Moritz',
    to: 'Bever',
    country: 'Switzerland',
    countryLabel: '🇨🇭 Switzerland',
    trainName: 'Glacier Express (Rhaetian Railway)',
    trainType: 'electric',
    emoji: '🏔️',
    colour: '#d7263d',
    description:
      'Climb through the snowy Swiss Alps on the famous Glacier Express line!',
    youtubeId: 'DmUpuhW5sUs',
    creatorName: 'Rail Relaxation',
    creatorUrl: 'https://www.youtube.com/@RailRelaxation',
    consent: 'embed-allowed-only',
    startSec: 225,
    endSec: 840,
    suggestedRate: 1,
    baseSpeedKmh: 50,
    // From the video description chapters (ROUTES.md).
    stops: [
      { name: 'St. Moritz', atSec: 225 },
      { name: 'Celerina', atSec: 427 },
      { name: 'Samedan', atSec: 596 },
      { name: 'Bever', atSec: 809 },
    ],
  },
  {
    id: 'hakone',
    title: 'Hakone Mountain Railway',
    from: 'Kowakidani',
    to: 'Gora',
    country: 'Japan',
    countryLabel: '🇯🇵 Japan',
    trainName: 'Hakone Tozan mountain train',
    trainType: 'electric',
    emoji: '🌸',
    colour: '#e64980',
    description:
      'Wind up a steep mountain railway in Japan, through tunnels and over bridges!',
    youtubeId: '9V8IAiuyjUE',
    creatorName: 'HKASAMA',
    creatorUrl: 'https://www.youtube.com/@HKASAMA',
    consent: 'embed-allowed-only',
    startSec: 2195,
    endSec: 2730,
    suggestedRate: 1,
    baseSpeedKmh: 35,
    // From the video description timeline (ROUTES.md).
    stops: [
      { name: 'Kowakidani', atSec: 2195 },
      { name: 'Chokoku-no-Mori', atSec: 2497 },
      { name: 'Gora', atSec: 2713 },
    ],
  },
  {
    id: 'spa-valley',
    title: 'Spa Valley Steam',
    from: 'Eridge',
    to: 'High Rocks',
    country: 'United Kingdom',
    countryLabel: '🇬🇧 United Kingdom',
    trainName: 'Steam locomotive 34053 “303 Squadron”',
    trainType: 'steam',
    emoji: '🚂',
    colour: '#2f9e44',
    description:
      'Drive a big British steam engine through green countryside!',
    youtubeId: 'Bx6w9NayDR0',
    creatorName: 'Spa Valley Spotter',
    creatorUrl: 'https://www.youtube.com/@spavalleyspotter',
    consent: 'embed-allowed-only',
    startSec: 0,
    endSec: 920,
    suggestedRate: 1.75,
    baseSpeedKmh: 40,
    // From the video description chapters (ROUTES.md). High Rocks is
    // listed there as a pass at 14:50; in the game it is a stop.
    stops: [
      { name: 'Eridge', atSec: 0 },
      { name: 'Groombridge', atSec: 420 },
      { name: 'High Rocks', atSec: 890 },
    ],
  },
  {
    id: 'white-pass',
    title: 'White Pass & Yukon',
    from: 'Tunnel Mountain',
    to: 'White Pass Summit',
    country: 'USA/Canada',
    countryLabel: '🇺🇸🇨🇦 USA/Canada',
    trainName: 'White Pass & Yukon diesel train',
    trainType: 'diesel',
    emoji: '🦅',
    colour: '#1971c2',
    description:
      'Climb a mountain railway built for gold-rush days, past bridges and snowy peaks!',
    youtubeId: 'tUl5VVveGEM',
    creatorName: 'DJ Hammers Transport',
    creatorUrl: 'https://www.youtube.com/@DJHTransport',
    consent: 'embed-allowed-only',
    startSec: 3240,
    endSec: 4110,
    suggestedRate: 1.5,
    baseSpeedKmh: 35,
    // Landmark timestamps from the video description (ROUTES.md) —
    // these are lookouts, not passenger stations, but they are the
    // game's stops on this route.
    stops: [
      { name: 'Tunnel Mountain', atSec: 3240 },
      { name: 'Abandoned Bridge', atSec: 3766 },
      { name: 'White Pass Summit', atSec: 4080 },
    ],
  },
  {
    id: 'durango',
    title: 'Durango & Silverton Steam',
    from: 'Rockwood',
    to: 'Tacoma',
    country: 'USA',
    countryLabel: '🇺🇸 USA',
    trainName: 'Durango & Silverton steam train',
    trainType: 'steam',
    emoji: '🤠',
    colour: '#e8590c',
    description:
      'Steam along a cliff-edge track high above a river in the American mountains!',
    youtubeId: 'W7U0opD9fXw',
    creatorName: '7idea Productions',
    creatorUrl: 'https://www.youtube.com/@7ideaproductions',
    consent: 'embed-allowed-only',
    startSec: 2930,
    endSec: 4385,
    suggestedRate: 2.5,
    baseSpeedKmh: 30,
    // From the video description chapters (ROUTES.md). High Line and
    // High Bridge are landmarks, played as stops.
    stops: [
      { name: 'Rockwood', atSec: 2930 },
      { name: 'High Line', atSec: 3157 },
      { name: 'High Bridge', atSec: 4012 },
      { name: 'Tacoma', atSec: 4355 },
    ],
  },
  {
    id: 'tranzalpine',
    title: 'TranzAlpine, Southern Alps',
    from: 'Springfield',
    to: "Arthur's Pass",
    country: 'New Zealand',
    countryLabel: '🇳🇿 New Zealand',
    trainName: 'TranzAlpine diesel train',
    trainType: 'diesel',
    emoji: '🐑',
    colour: '#0ca678',
    description:
      'Cross rivers and gorges on one of the world’s great train trips, in New Zealand!',
    youtubeId: 'GxIjoeD0rgw',
    creatorName: 'Timsvideochannel1',
    creatorUrl: 'https://www.youtube.com/@Timsvideochannel1',
    consent: 'embed-allowed-only',
    startSec: 0,
    endSec: 600,
    suggestedRate: 1,
    baseSpeedKmh: 70,
    // ALL estimated (ROUTES.md) — the video has no chapters;
    // calibrate by watching the embed before trusting stop logic.
    stops: [
      { name: 'Springfield', atSec: 0, estimated: true },
      { name: 'Cass', atSec: 300, estimated: true },
      { name: "Arthur's Pass", atSec: 570, estimated: true },
    ],
  },
]

export const playableRoutes = ROUTES.filter((r) => !r.comingSoon && r.youtubeId)

export function routeById(id: string): KidLocoRoute | undefined {
  return ROUTES.find((r) => r.id === id)
}

/** True when any stop time on the route is still an estimate. */
export function hasEstimatedStops(route: KidLocoRoute): boolean {
  return route.stops.some((s) => s.estimated)
}

/**
 * Rough trip length in minutes at the suggested cruising rate,
 * capped at YouTube's maximum playbackRate of 2×.
 */
export function approxTripMinutes(route: KidLocoRoute): number {
  const rate = Math.min(route.suggestedRate, 2)
  return Math.max(1, Math.round((route.endSec - route.startSec) / rate / 60))
}

/** Max achievable score for a route — used for stars. Keep in sync with DriveScreen. */
export function maxScore(route: KidLocoRoute): number {
  // Per stop after the first: 300 (perfect stop) + 50 (doors open) +
  // 50 (doors close). The first stop is where you start, so doors only
  // (100). Plus 200 finish bonus. (Horn toots are bonus sprinkles on top.)
  return Math.max(0, route.stops.length - 1) * 400 + 100 + 200
}

export function starsForScore(route: KidLocoRoute, score: number): 0 | 1 | 2 | 3 {
  const pct = maxScore(route) > 0 ? score / maxScore(route) : 0
  if (pct >= 0.85) return 3
  if (pct >= 0.6) return 2
  if (pct >= 0.35) return 1
  return 0
}

export function rankForStars(stars: number): string {
  switch (stars) {
    case 3:
      return '🏆 Master Driver'
    case 2:
      return '⭐ Super Driver'
    case 1:
      return '🚆 Junior Driver'
    default:
      return '🌱 Trainee Driver'
  }
}
