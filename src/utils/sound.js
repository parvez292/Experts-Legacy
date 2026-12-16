// Short, subtle beep via Web Audio. Silently does nothing if the browser blocks audio.
export function beep(freq = 880, ms = 180) {
  try {
    const A = window.AudioContext || window.webkitAudioContext, c = new A(), o = c.createOscillator(), g = c.createGain();
    o.frequency.value = freq; g.gain.value = 0.08; o.connect(g); g.connect(c.destination); o.start();
    setTimeout(() => { o.stop(); c.close(); }, ms);
  } catch { /* ignore */ }
}
