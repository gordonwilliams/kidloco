import type { TrainType } from '../routes'

/**
 * All KidLoco sound is simulated with WebAudio — the YouTube video itself
 * stays muted. Horn/whistle character varies by train type; the engine hum
 * follows the power notch.
 */
class SoundEngine {
  private ctx: AudioContext | null = null
  private engineOsc: OscillatorNode | null = null
  private engineGain: GainNode | null = null
  private noiseGain: GainNode | null = null
  muted = false

  private ensure(): AudioContext | null {
    if (this.muted) return null
    try {
      if (!this.ctx) {
        const AC =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext
        this.ctx = new AC()
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume()
      return this.ctx
    } catch {
      return null
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted
    if (muted) this.stopEngine()
  }

  /** Two/three-tone horn (electric/diesel) or steam whistle. */
  horn(type: TrainType, long = false) {
    const ctx = this.ensure()
    if (!ctx) return
    const t = ctx.currentTime
    const dur = long ? 0.9 : 0.45
    const freqs =
      type === 'steam'
        ? [622, 740, 932] // bright whistle chord
        : type === 'diesel'
          ? [220, 277] // deep air horn
          : [370, 466] // electric two-tone
    for (const f of freqs) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = type === 'steam' ? 'sine' : 'triangle'
      osc.frequency.value = f
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(0.12, t + 0.04)
      gain.gain.setValueAtTime(0.12, t + dur - 0.08)
      gain.gain.linearRampToValueAtTime(0, t + dur)
      osc.connect(gain).connect(ctx.destination)
      osc.start(t)
      osc.stop(t + dur + 0.05)
    }
  }

  /** Door beep-beep. */
  doorBeep(opening: boolean) {
    const ctx = this.ensure()
    if (!ctx) return
    const t = ctx.currentTime
    const notes = opening ? [880, 1175] : [1175, 880, 1175]
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = f
      const start = t + i * 0.16
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(0.1, start + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14)
      osc.connect(gain).connect(ctx.destination)
      osc.start(start)
      osc.stop(start + 0.16)
    })
  }

  /** Happy station-arrival chime. */
  chime() {
    const ctx = this.ensure()
    if (!ctx) return
    const t = ctx.currentTime
    ;[659, 784, 988, 1319].forEach((f, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = f
      const start = t + i * 0.13
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(0.09, start + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.35)
      osc.connect(gain).connect(ctx.destination)
      osc.start(start)
      osc.stop(start + 0.4)
    })
  }

  /** Engine hum follows power notch 0..4 (0 = silent). */
  setEngine(type: TrainType, notch: number) {
    if (notch <= 0 || this.muted) {
      this.stopEngine()
      return
    }
    const ctx = this.ensure()
    if (!ctx) return
    if (!this.engineOsc) {
      this.engineOsc = ctx.createOscillator()
      this.engineGain = ctx.createGain()
      this.engineOsc.type = type === 'steam' ? 'sawtooth' : 'triangle'
      this.engineGain.gain.value = 0
      // Gentle low-pass so it hums rather than buzzes.
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 500
      this.engineOsc.connect(filter).connect(this.engineGain).connect(ctx.destination)
      this.engineOsc.start()

      // Rolling noise (wheels on track), very quiet.
      const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      const noise = ctx.createBufferSource()
      noise.buffer = buffer
      noise.loop = true
      const noiseFilter = ctx.createBiquadFilter()
      noiseFilter.type = 'lowpass'
      noiseFilter.frequency.value = 400
      this.noiseGain = ctx.createGain()
      this.noiseGain.gain.value = 0
      noise.connect(noiseFilter).connect(this.noiseGain).connect(ctx.destination)
      noise.start()
    }
    const base = type === 'steam' ? 55 : type === 'diesel' ? 65 : 90
    const t = ctx.currentTime
    this.engineOsc.frequency.linearRampToValueAtTime(base + notch * 22, t + 0.4)
    this.engineGain?.gain.linearRampToValueAtTime(0.015 + notch * 0.012, t + 0.4)
    this.noiseGain?.gain.linearRampToValueAtTime(notch * 0.008, t + 0.4)
  }

  stopEngine() {
    if (this.ctx && this.engineGain) {
      this.engineGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.3)
    }
    if (this.ctx && this.noiseGain) {
      this.noiseGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.3)
    }
  }
}

export const sound = new SoundEngine()
