/**
 * Minimal YouTube IFrame Player API loader + types.
 *
 * COMPLIANCE: KidLoco uses only plain playVideo / pauseVideo /
 * setPlaybackRate / mute, reads getCurrentTime for position, and cues the
 * video once at the route's start timestamp via the `start` playerVar.
 * No seeking during play, no seek-loops, no reloading, nothing drawn over
 * the player, and the player's own controls/title stay visible.
 */

export interface YTPlayer {
  playVideo(): void
  pauseVideo(): void
  mute(): void
  setPlaybackRate(rate: number): void
  getCurrentTime(): number
  getPlayerState(): number
  destroy(): void
}

interface YTNamespace {
  Player: new (
    elementId: string,
    options: {
      videoId: string
      playerVars?: Record<string, string | number>
      events?: {
        onReady?: (e: { target: YTPlayer }) => void
        onStateChange?: (e: { data: number; target: YTPlayer }) => void
        onError?: (e: { data: number }) => void
      }
    },
  ) => YTPlayer
  PlayerState: { ENDED: number; PLAYING: number; PAUSED: number }
}

declare global {
  interface Window {
    YT?: YTNamespace
    onYouTubeIframeAPIReady?: () => void
  }
}

let apiPromise: Promise<YTNamespace> | null = null

export function loadYouTubeApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (apiPromise) return apiPromise
  apiPromise = new Promise((resolve, reject) => {
    const prev = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      prev?.()
      if (window.YT) resolve(window.YT)
      else reject(new Error('YouTube API failed to load'))
    }
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.async = true
    script.onerror = () => reject(new Error('YouTube API failed to load'))
    document.head.appendChild(script)
  })
  return apiPromise
}

export const YT_STATE = { ENDED: 0, PLAYING: 1, PAUSED: 2 } as const
