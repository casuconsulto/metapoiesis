// overtone: sonic signatures built from a harmonic series.
// fundamental carries state, partials carry meaning. every signature
// also has a text label + glyph: color/sound is never the sole carrier.
export const SIGNATURES = {
  listening: { label: 'listening', glyph: '◉', fundamental: 220,
    partials: [1, 2, 3], gains: [0.5, 0.25, 0.12], seconds: 0.35 },
  thinking: { label: 'thinking', glyph: '◐', fundamental: 196,
    partials: [1, 2, 3, 4], gains: [0.4, 0.3, 0.15, 0.07], seconds: 0.6 },
  proposal: { label: 'proposal — approval needed', glyph: '◇', fundamental: 262,
    partials: [1, 3, 5], gains: [0.45, 0.22, 0.1], seconds: 0.5 },
  done: { label: 'done', glyph: '✓', fundamental: 330,
    partials: [1, 2, 4], gains: [0.5, 0.28, 0.1], seconds: 0.4 },
  error: { label: 'error', glyph: '✕', fundamental: 147,
    partials: [1, 2.02, 2.94], gains: [0.5, 0.3, 0.18], seconds: 0.55 },
};

export function playSignature(name, audioCtx) {
  const sig = SIGNATURES[name];
  if (!sig || !audioCtx) return false;
  const t0 = audioCtx.currentTime;
  sig.partials.forEach((p, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = sig.fundamental * p;
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(sig.gains[i] * 0.2, t0 + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + sig.seconds);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t0); osc.stop(t0 + sig.seconds + 0.05);
  });
  return true;
}
