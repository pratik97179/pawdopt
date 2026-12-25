const LOUDNESS = 0.09;
const FADE_S = 0.18;
const PURR_MS = 1300;
const PURRS_PER_SECOND = 24;
const NOISE_SECONDS = 2;

let sound: Readonly<{ context: AudioContext; volume: GainNode }> | null = null;
let quiet: ReturnType<typeof setTimeout> | undefined;

/** Soft low noise that swells and fades many times a second. */
function build() {
  const context = new AudioContext();
  const noise = context.createBuffer(1, context.sampleRate * NOISE_SECONDS, context.sampleRate);
  const samples = noise.getChannelData(0);
  let level = 0;
  for (let i = 0; i < samples.length; i++) {
    level = level * 0.96 + (Math.random() * 2 - 1) * 0.04;
    samples[i] = level * 6;
  }
  const source = new AudioBufferSourceNode(context, { buffer: noise, loop: true });
  const muffle = new BiquadFilterNode(context, { type: "lowpass", frequency: 420 });
  const swell = new GainNode(context, { gain: 0.5 });
  const breath = new OscillatorNode(context, { frequency: PURRS_PER_SECOND });
  breath.connect(new GainNode(context, { gain: 0.5 })).connect(swell.gain);
  const volume = new GainNode(context, { gain: 0 });
  source.connect(muffle).connect(swell).connect(volume).connect(context.destination);
  source.start();
  breath.start();
  return { context, volume };
}

/** Purrs for a moment. Browsers keep a page silent until its first click or key press. */
export function purr() {
  if (!navigator.userActivation?.hasBeenActive) return;
  sound ??= build();
  const { context, volume } = sound;
  void context.resume();
  volume.gain.setTargetAtTime(LOUDNESS, context.currentTime, FADE_S);
  clearTimeout(quiet);
  quiet = setTimeout(() => {
    volume.gain.setTargetAtTime(0, context.currentTime, FADE_S);
  }, PURR_MS);
}
