let ctx: AudioContext | null = null;

export function bangunkanSuara() {
  try {
    ctx ??= new AudioContext();
    if (ctx.state !== "running") ctx.resume().catch(() => {});
  } catch {
    ctx = null;
  }
}

const hidup = () => (ctx?.state === "running" ? ctx : null);

export function nadaBip(c: BaseAudioContext, t: number, nada = 880, lama = 0.09, keras = 0.16) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = "triangle";
  o.frequency.value = nada;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(keras, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + lama + 0.02);
}

export function nadaCekrek(c: BaseAudioContext, t: number) {
  [0, 0.085].forEach((jeda, i) => {
    const n = Math.floor(c.sampleRate * 0.05);
    const isi = c.createBuffer(1, n, c.sampleRate);
    const d = isi.getChannelData(0);
    for (let j = 0; j < n; j++) d[j] = (Math.random() * 2 - 1) * (1 - j / n) ** 3;
    const s = c.createBufferSource();
    s.buffer = isi;
    const f = c.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = i ? 2100 : 3400;
    f.Q.value = 0.8;
    const g = c.createGain();
    g.gain.value = 0.5;
    s.connect(f).connect(g).connect(c.destination);
    s.start(t + jeda);
  });
}

export function bip(nada?: number) {
  const c = hidup();
  if (c) nadaBip(c, c.currentTime, nada);
}
export function cekrek() {
  const c = hidup();
  if (c) nadaCekrek(c, c.currentTime);
}

export function derit(lama = 1.6) {
  const c = hidup();
  if (!c) return;
  const t = c.currentTime;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = "square";
  o.frequency.setValueAtTime(70, t);
  o.frequency.linearRampToValueAtTime(92, t + lama);
  g.gain.setValueAtTime(0.018, t);
  g.gain.setValueAtTime(0.018, t + lama - 0.08);
  g.gain.linearRampToValueAtTime(0.0001, t + lama);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + lama);
}

export const suaraIndonesia = () =>
  typeof speechSynthesis === "undefined"
    ? null
    : (speechSynthesis
        .getVoices()
        .filter((v) => v.localService && /^(id|in)([-_]|$)/i.test(v.lang))
        .at(0) ?? null);

export function bacakan(teks: string) {
  const v = suaraIndonesia();
  if (!v) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(teks);
  u.voice = v;
  u.lang = v.lang;
  u.rate = 1.05;
  speechSynthesis.speak(u);
}
export const diamkan = () => {
  if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
};
