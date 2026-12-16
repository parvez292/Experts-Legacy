export function Bars({ items, label, max = 100 }) {
  const n = items.length, bw = 300 / n;
  return (<svg viewBox="0 0 300 140" width="100%" role="img" aria-label={label}>
    {items.map((it, i) => { const h = Math.max(0, Math.min(1, it.value / max)) * 110; return (
      <g key={i}><rect x={i * bw + 2} y={115 - h} width={bw - 4} height={h} rx="2" fill="var(--royal)" />
        {n <= 8 && <text x={i * bw + bw / 2} y="132" fontSize="10" textAnchor="middle" fill="currentColor">{it.label}</text>}</g>); })}
    <line x1="0" y1="115" x2="300" y2="115" stroke="var(--line)" /></svg>);
}
export function Line({ values, label }) {
  const mx = Math.max(10, ...values), mn = Math.min(0, ...values), n = Math.max(1, values.length - 1);
  const pts = values.map((v, i) => `${(i / n) * 290 + 5},${115 - ((v - mn) / (mx - mn)) * 105}`).join(" ");
  return (<svg viewBox="0 0 300 130" width="100%" role="img" aria-label={label}>
    <line x1="0" y1="115" x2="300" y2="115" stroke="var(--line)" /><polyline points={pts} fill="none" stroke="var(--gold)" strokeWidth="2.5" strokeLinejoin="round" /></svg>);
}
export function Pie({ parts, label }) {
  const total = parts.reduce((a, p) => a + p.value, 0); let a = -Math.PI / 2;
  const P = (t) => `${50 + 40 * Math.cos(t)} ${50 + 40 * Math.sin(t)}`;
  return (<svg viewBox="0 0 100 100" width="140" height="140" role="img" aria-label={label}>
    {!total ? <circle cx="50" cy="50" r="40" fill="var(--line)" /> : parts.filter((p) => p.value).map((p, i) => {
      const f = p.value / total; if (f === 1) return <circle key={i} cx="50" cy="50" r="40" fill={p.color} />;
      const a2 = a + f * 2 * Math.PI, d = `M50 50L${P(a)}A40 40 0 ${f > 0.5 ? 1 : 0} 1 ${P(a2)}Z`; a = a2; return <path key={i} d={d} fill={p.color} />; })}</svg>);
}
