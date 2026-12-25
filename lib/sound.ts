let ctx: AudioContext | null = null;

export function wakeAudio() {
  try {
    ctx ??= new AudioContext();
    if (ctx.state !== "running") ctx.resume().catch(() => {});
  } catch {
    ctx = null;
  }
}

const running = () => (ctx?.state === "running" ? ctx : null);

export function beepTone(c: BaseAudioContext, t: number, tone = 880, duration = 0.09, volume = 0.16) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = "triangle";
  o.frequency.value = tone;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + duration + 0.02);
}

export function shutterTone(c: BaseAudioContext, t: number) {
  [0, 0.085].forEach((delay, i) => {
    const n = Math.floor(c.sampleRate * 0.05);
    const buffer = c.createBuffer(1, n, c.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let j = 0; j < n; j++) samples[j] = (Math.random() * 2 - 1) * (1 - j / n) ** 3;
    const s = c.createBufferSource();
    s.buffer = buffer;
    const f = c.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = i ? 2100 : 3400;
    f.Q.value = 0.8;
    const g = c.createGain();
    g.gain.value = 0.5;
    s.connect(f).connect(g).connect(c.destination);
    s.start(t + delay);
  });
}

export function beep(tone?: number) {
  const c = running();
  if (c) beepTone(c, c.currentTime, tone);
}
export function shutter() {
  const c = running();
  if (c) shutterTone(c, c.currentTime);
}

export function whir(duration = 1.6) {
  const c = running();
  if (!c) return;
  const t = c.currentTime;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = "square";
  o.frequency.setValueAtTime(70, t);
  o.frequency.linearRampToValueAtTime(92, t + duration);
  g.gain.setValueAtTime(0.018, t);
  g.gain.setValueAtTime(0.018, t + duration - 0.08);
  g.gain.linearRampToValueAtTime(0.0001, t + duration);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + duration);
}

export const indonesianVoice = () =>
  typeof speechSynthesis === "undefined"
    ? null
    : (speechSynthesis
        .getVoices()
        .filter((v) => v.localService && /^(id|in)([-_]|$)/i.test(v.lang))
        .at(0) ?? null);

export function speak(text: string) {
  const v = indonesianVoice();
  if (!v) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = v;
  u.lang = v.lang;
  u.rate = 1.05;
  speechSynthesis.speak(u);
}
export const stopSpeaking = () => {
  if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
};
