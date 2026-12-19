let context: AudioContext | null = null

function audio(): AudioContext | null {
  if (typeof AudioContext === 'undefined') return null
  if (!context) context = new AudioContext()
  if (context.state === 'suspended') void context.resume()
  return context
}

export function unlockAudio(): void {
  audio()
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

export function playPlace(): void {
  tone(420, 0.06, 'triangle', 0.03)
}

export function playStrike(clean: boolean): void {
  noise(clean ? 0.12 : 0.08, clean ? 0.08 : 0.05, clean ? 900 : 400)
  tone(clean ? 180 : 120, 0.1, 'sine', 0.04)
}

export function playShatter(): void {
  noise(0.28, 0.12, 200)
  tone(90, 0.22, 'sawtooth', 0.03)
}

export function playMiss(): void {
  tone(140, 0.09, 'square', 0.025)
}
