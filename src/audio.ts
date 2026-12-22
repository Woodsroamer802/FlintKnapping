import type { ToolId } from './data.ts'

let context: AudioContext | null = null
let loading: Promise<void> | null = null
let silentLoop: HTMLAudioElement | null = null

const VOLUME_KEY = 'flintknapping-volume'
const MUTE_KEY = 'flintknapping-muted'

function readVolume(): number {
  try {
    const raw = localStorage.getItem(VOLUME_KEY)
    const value = raw === null ? 1 : Number(raw)
    return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 1
  } catch {
    return 1
  }
}

function readMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1'
  } catch {
    return false
  }
}

let volume = readVolume()
let muted = readMuted()

function level(): number {
  return muted ? 0 : volume
}

export function noiseVolume(): number {
  return volume
}

export function noiseMuted(): boolean {
  return muted
}

export function setNoiseVolume(next: number): void {
  volume = Math.max(0, Math.min(1, next))
  try {
    localStorage.setItem(VOLUME_KEY, String(volume))
  } catch {
    // Volume still applies for this sitting.
  }
}

export function setNoiseMuted(next: boolean): void {
  muted = next
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0')
  } catch {
    // Mute still applies for this sitting.
  }
}

const buffers: Record<string, AudioBuffer[]> = {}
const clipUrls: Record<string, string[]> = {}

const STRIKE_FILES: Record<ToolId, string[]> = {
  hammerstone: ['sounds/hammer-1.wav', 'sounds/hammer-2.wav', 'sounds/hammer-3.wav'],
  billet: ['sounds/billet-1.wav', 'sounds/billet-2.wav', 'sounds/billet-3.wav'],
  bopper: ['sounds/bopper-1.wav', 'sounds/bopper-2.wav', 'sounds/bopper-3.wav'],
  flaker: ['sounds/flaker-1.wav', 'sounds/flaker-2.wav', 'sounds/flaker-3.wav'],
  notcher: [],
}

function soundUrl(path: string): string {
  return new URL(path, document.baseURI).href
}

function preferPlaybackSession(): void {
  const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession
  if (session) session.type = 'playback'
}

function audio(): AudioContext | null {
  if (typeof AudioContext === 'undefined') return null
  preferPlaybackSession()
  if (!context) context = new AudioContext()
  if (context.state === 'suspended') void context.resume()
  return context
}

function unlockMediaChannel(): void {
  preferPlaybackSession()
  if (silentLoop) {
    if (silentLoop.paused) void silentLoop.play().catch(() => {})
    return
  }
  const loop = new Audio(soundUrl('sounds/silence.wav'))
  loop.loop = true
  loop.volume = 0.01
  silentLoop = loop
  void loop.play().catch(() => {})
}

async function loadClip(ctx: AudioContext, path: string): Promise<AudioBuffer | null> {
  try {
    const response = await fetch(soundUrl(path))
    const bytes = await response.arrayBuffer()
    if (bytes.byteLength === 0) return null
    return await ctx.decodeAudioData(bytes.slice(0))
  } catch {
    return null
  }
}

async function loadSamples(): Promise<void> {
  const ctx = audio()
  if (!ctx) return
  const jobs: Array<Promise<void>> = []
  for (const [tool, files] of Object.entries(STRIKE_FILES)) {
    jobs.push(
      Promise.all(files.map((file) => loadClip(ctx, file))).then((loaded) => {
        const ready = loaded.filter((clip): clip is AudioBuffer => clip !== null)
        buffers[tool] = ready
        clipUrls[tool] = files.map(soundUrl)
      }),
    )
  }
  jobs.push(
    loadClip(ctx, 'sounds/shatter.wav').then((clip) => {
      buffers.shatter = clip ? [clip] : []
      clipUrls.shatter = [soundUrl('sounds/shatter.wav')]
    }),
  )
  await Promise.all(jobs)
  const loadedAny = Object.values(buffers).some((list) => list.length > 0)
  if (!loadedAny) loading = null
}

export function unlockAudio(): void {
  unlockMediaChannel()
  for (const [tool, files] of Object.entries(STRIKE_FILES)) {
    clipUrls[tool] = files.map(soundUrl)
  }
  clipUrls.shatter = [soundUrl('sounds/shatter.wav')]
  const ctx = audio()
  if (!ctx || loading) return
  loading = loadSamples()
}

function tone(frequency: number, duration: number, type: OscillatorType, gain: number): void {
  const ctx = audio()
  if (!ctx || level() <= 0) return
  const osc = ctx.createOscillator()
  const amp = ctx.createGain()
  osc.type = type
  osc.frequency.value = frequency
  amp.gain.value = gain * level()
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration)
  osc.connect(amp)
  amp.connect(ctx.destination)
  osc.start()
  osc.stop(ctx.currentTime + duration)
}

function noise(duration: number, gain: number, highpass: number): void {
  const ctx = audio()
  if (!ctx || level() <= 0) return
  const length = Math.floor(ctx.sampleRate * duration)
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1
  const source = ctx.createBufferSource()
  source.buffer = buffer
  const filter = ctx.createBiquadFilter()
  filter.type = 'highpass'
  filter.frequency.value = highpass
  const amp = ctx.createGain()
  amp.gain.value = gain * level()
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration)
  source.connect(filter)
  filter.connect(amp)
  amp.connect(ctx.destination)
  source.start()
}

function playElement(url: string, gain: number): void {
  const clip = new Audio(url)
  clip.volume = Math.max(0, Math.min(1, gain * level()))
  void clip.play().catch(() => {})
}

function playBuffer(tool: string, gain: number): boolean {
  if (level() <= 0) return true
  const ctx = audio()
  const list = buffers[tool]
  if (ctx && list && list.length > 0 && ctx.state === 'running') {
    const source = ctx.createBufferSource()
    source.buffer = list[Math.floor(Math.random() * list.length)]
    source.playbackRate.value = 0.96 + Math.random() * 0.08
    const amp = ctx.createGain()
    amp.gain.value = gain * level()
    source.connect(amp)
    amp.connect(ctx.destination)
    source.start()
    return true
  }
  const urls = clipUrls[tool]
  if (urls && urls.length > 0 && level() > 0) {
    playElement(urls[Math.floor(Math.random() * urls.length)], gain)
    return true
  }
  return false
}

export function playPlace(): void {
  tone(420, 0.06, 'triangle', 0.03)
}

export function playStrike(tool: ToolId, clean: boolean): void {
  unlockAudio()
  const gain = clean ? 1 : 0.7
  if (playBuffer(tool, gain)) return
  if (tool === 'flaker') {
    noise(0.05, clean ? 0.08 : 0.05, 1400)
    tone(640, 0.05, 'triangle', 0.05)
    return
  }
  if (tool === 'notcher') {
    noise(0.04, clean ? 0.07 : 0.045, 1800)
    tone(880, 0.04, 'triangle', 0.045)
    return
  }
  if (tool === 'billet' || tool === 'bopper') {
    noise(clean ? 0.1 : 0.07, clean ? 0.1 : 0.06, 280)
    tone(tool === 'billet' ? 110 : 140, 0.12, 'sine', 0.08)
    return
  }
  noise(clean ? 0.12 : 0.08, clean ? 0.12 : 0.08, 900)
  tone(clean ? 180 : 120, 0.1, 'sine', 0.06)
}

export function playShatter(): void {
  unlockAudio()
  if (playBuffer('shatter', 1)) return
  noise(0.28, 0.16, 200)
  tone(90, 0.22, 'sawtooth', 0.05)
}

export function playMiss(): void {
  tone(140, 0.09, 'square', 0.04)
}
