import { focusStore } from './focus'
import { settingsStore } from './settings'

type Kind = 'rain' | 'brown' | 'white'

let audio: AudioContext | null = null
let source: AudioBufferSourceNode | null = null
let gain: GainNode | null = null
let playing: Kind | null = null
let preview = 0

function noise(context: AudioContext, kind: Kind) {
  const length = context.sampleRate * 4
  const buffer = context.createBuffer(2, length, context.sampleRate)
  for (let channel = 0; channel < 2; channel += 1) {
    const out = buffer.getChannelData(channel)
    let last = 0
    let b0 = 0, b1 = 0, b2 = 0
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1
      if (kind === 'brown') {
        last = (last + 0.02 * white) / 1.02
        out[i] = last * 3.5
      } else if (kind === 'rain') {
        b0 = 0.99765 * b0 + white * 0.099046
        b1 = 0.963 * b1 + white * 0.2965545
        b2 = 0.57 * b2 + white * 1.0526913
        const drop = Math.random() < 0.0009 ? (Math.random() * 2 - 1) * 0.9 : 0
        out[i] = (b0 + b1 + b2 + white * 0.1848) * 0.11 + drop
      } else {
        out[i] = white * 0.25
      }
    }
  }
  return buffer
}

function stop() {
  if (!source || !gain || !audio) return
  const node = source
  gain.gain.setTargetAtTime(0, audio.currentTime, 0.25)
  window.setTimeout(() => node.stop(), 900)
  source = null
  playing = null
}

function play(kind: Kind) {
  audio ??= new AudioContext()
  if (audio.state === 'suspended') void audio.resume()
  const volume = settingsStore.get().ambientVolume * 0.6
  if (playing === kind && gain) {
    gain.gain.setTargetAtTime(volume, audio.currentTime, 0.1)
    return
  }
  stop()
  gain = audio.createGain()
  gain.gain.value = 0
  const filter = audio.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = kind === 'rain' ? 7000 : kind === 'brown' ? 1200 : 10000
  source = audio.createBufferSource()
  source.buffer = noise(audio, kind)
  source.loop = true
  source.connect(filter).connect(gain).connect(audio.destination)
  source.start()
  gain.gain.setTargetAtTime(volume, audio.currentTime, 0.4)
  playing = kind
}

function sync() {
  const settings = settingsStore.get()
  const focus = focusStore.get()
  const want = settings.ambient !== 'off' && ((focus.phase === 'focus' && !focus.paused) || preview > Date.now())
  if (want) play(settings.ambient as Kind)
  else stop()
}

export const ambient = {
  preview() {
    preview = Date.now() + 4000
    sync()
    window.setTimeout(sync, 4100)
  },
  isPlaying: () => playing !== null,
}

let lastKey = ''
const onChange = () => {
  const settings = settingsStore.get()
  const focus = focusStore.get()
  const key = `${settings.ambient}|${settings.ambientVolume}|${focus.phase}|${focus.paused}`
  if (key === lastKey) return
  lastKey = key
  sync()
}
settingsStore.subscribe(onChange)
focusStore.subscribe(onChange)
window.addEventListener('pointerdown', () => {
  if (audio?.state === 'suspended') void audio.resume()
  else if (!audio && settingsStore.get().ambient !== 'off' && focusStore.get().phase === 'focus') sync()
}, { capture: true })
