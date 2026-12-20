import type { ToolId } from './data.ts'

let context: AudioContext | null = null
let loading: Promise<void> | null = null

const buffers: Record<string, AudioBuffer[]> = {}

const STRIKE_FILES: Record<ToolId, string[]> = {
  hammerstone: ['sounds/hammer-1.wav', 'sounds/hammer-2.wav', 'sounds/hammer-3.wav'],
  billet: ['sounds/billet-1.wav', 'sounds/billet-2.wav', 'sounds/billet-3.wav'],
  bopper: ['sounds/bopper-1.wav', 'sounds/bopper-2.wav', 'sounds/bopper-3.wav'],
  flaker: ['sounds/flaker-1.wav', 'sounds/flaker-2.wav', 'sounds/flaker-3.wav'],
}

function audio(): AudioContext | null {
  if (typeof AudioContext === 'undefined') return null
  if (!context) context = new AudioContext()
  if (context.state === 'suspended') void context.resume()
  return context
}

async function loadClip(ctx: AudioContext, path: string): Promise<AudioBuffer | null> {
  try {
    const response = await fetch(path)
    if (!response.ok) return null
    const bytes = await response.arrayBuffer()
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
        buffers[tool] = loaded.filter((clip): clip is AudioBuffer => clip !== null)
      }),
    )
  }
  jobs.push(
    loadClip(ctx, 'sounds/shatter.wav').then((clip) => {
      buffers.shatter = clip ? [clip] : []
    }),
  )
  await Promise.all(jobs)
}

export function unlockAudio(): void {
  const ctx = audio()
  if (!ctx || loading) return
  loading = loadSamples()
}

function tone(frequency: number, duration: number, type: OscillatorType, gain: number): void {
  const ctx = audio()
  if (!ctx) return
  const osc = ctx.createOscillator()
  const amp = ctx.createGain()
  osc.type = type
  osc.frequency.value = frequency
  amp.gain.value = gain
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration)
  osc.connect(amp)
  amp.connect(ctx.destination)
  osc.start()
  osc.stop(ctx.currentTime + duration)
}

function noise(duration: number, gain: number, highpass: number): void {
  const ctx = audio()
  if (!ctx) return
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
  amp.gain.value = gain
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration)
  source.connect(filter)
  filter.connect(amp)
  amp.connect(ctx.destination)
  source.start()
}

function playBuffer(list: AudioBuffer[] | undefined, gain: number): boolean {
  const ctx = audio()
  if (!ctx || !list || list.length === 0) return false
  const source = ctx.createBufferSource()
  source.buffer = list[Math.floor(Math.random() * list.length)]
  source.playbackRate.value = 0.96 + Math.random() * 0.08
  const amp = ctx.createGain()
  amp.gain.value = gain
  source.connect(amp)
  amp.connect(ctx.destination)
  source.start()
  return true
}

export function playPlace(): void {
  tone(420, 0.06, 'triangle', 0.03)
}

export function playStrike(tool: ToolId, clean: boolean): void {
  const gain = clean ? 0.92 : 0.58
  if (playBuffer(buffers[tool], gain)) return
  if (tool === 'flaker') {
    noise(0.05, clean ? 0.05 : 0.03, 1400)
    tone(640, 0.05, 'triangle', 0.03)
    return
  }
  if (tool === 'billet' || tool === 'bopper') {
    noise(clean ? 0.1 : 0.07, clean ? 0.06 : 0.04, 280)
    tone(tool === 'billet' ? 110 : 140, 0.12, 'sine', 0.05)
    return
  }
  noise(clean ? 0.12 : 0.08, clean ? 0.08 : 0.05, 900)
  tone(clean ? 180 : 120, 0.1, 'sine', 0.04)
}

export function playShatter(): void {
  if (playBuffer(buffers.shatter, 0.95)) return
  noise(0.28, 0.12, 200)
  tone(90, 0.22, 'sawtooth', 0.03)
}

export function playMiss(): void {
  tone(140, 0.09, 'square', 0.025)
}
