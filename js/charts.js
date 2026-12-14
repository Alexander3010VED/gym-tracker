// Biểu đồ SVG nhẹ, không thư viện ngoài
import {toDate, fmtShort, esc} from './util.js';

const W = 340;
const EMPTY = msg => `<div class="empty sm">${msg}</div>`;

// series: [{points: [[dateStr, y]], color, dash, dots}]
export function lineChart({series, height = 160, fmt = v => String(Math.round(v)), band, empty = 'Cần ít nhất 2 lần ghi để vẽ biểu đồ'}) {
  const all = series.flatMap(s => s.points);
  if (new Set(all.map(p => p[0])).size < 2) return EMPTY(empty);
  const xd = p => toDate(p[0]).getTime() / 864e5;
  const xs = all.map(xd);
  const ys = all.map(p => p[1]).concat(band || []);
  let x0 = Math.min(...xs), x1 = Math.max(...xs);
  if (x1 === x0) x1 = x0 + 1;
  let y0 = Math.min(...ys), y1 = Math.max(...ys);
  const pad = (y1 - y0) * 0.15 || 1;
  y0 -= pad; y1 += pad;
  const L = 40, R = 10, T = 10, B = 22, w = W - L - R, h = height - T - B;
  const X = x => L + (x - x0) / (x1 - x0) * w;
  const Y = y => T + (1 - (y - y0) / (y1 - y0)) * h;
  let g = '';
  if (band) g += `<rect x="${L}" y="${Y(band[1])}" width="${w}" height="${Y(band[0]) - Y(band[1])}" class="band"/>`;
  for (let i = 0; i <= 3; i++) {
    const v = y0 + (y1 - y0) * i / 3;
    g += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" class="grid"/><text x="${L - 6}" y="${Y(v) + 4}" class="ax" text-anchor="end">${esc(fmt(v))}</text>`;
  }
  const sorted = [...all].sort((a, b) => xd(a) - xd(b));
  const labels = [sorted[0], sorted[Math.floor(sorted.length / 2)], sorted[sorted.length - 1]];
  const seen = new Set();
  for (const p of labels) {
    if (seen.has(p[0])) continue;
    seen.add(p[0]);
    g += `<text x="${X(xd(p))}" y="${height - 6}" class="ax" text-anchor="middle">${fmtShort(p[0])}</text>`;
  }
  for (const s of series) {
    const pts = [...s.points].sort((a, b) => xd(a) - xd(b));
    if (!pts.length) continue;
    g += `<path d="${pts.map((p, i) => `${i ? 'L' : 'M'}${X(xd(p)).toFixed(1)},${Y(p[1]).toFixed(1)}`).join('')}" fill="none" stroke="${s.color}" stroke-width="${s.width || 2.2}" ${s.dash ? 'stroke-dasharray="4 4"' : ''} stroke-linejoin="round" stroke-linecap="round"/>`;
    if (s.dots !== false && pts.length <= 45) g += pts.map(p => `<circle cx="${X(xd(p))}" cy="${Y(p[1])}" r="2.8" fill="${s.color}"/>`).join('');
  }
  return `<svg viewBox="0 0 ${W} ${height}" class="chart" role="img">${g}</svg>`;
}

// Cột dọc: labels[], values[] (null = không có dữ liệu)
export function barChart({labels, values, height = 160, fmt = v => String(Math.round(v)), band, color = 'var(--acc)', colorFn}) {
  const vals = values.map(v => v || 0);
  const maxV = Math.max(...vals, ...(band || []), 1) * 1.12;
  const L = 36, R = 8, T = 10, B = 22, w = W - L - R, h = height - T - B;
  const Y = v => T + (1 - v / maxV) * h;
  const bw = w / labels.length;
  let g = '';
  if (band) g += `<rect x="${L}" y="${Y(band[1])}" width="${w}" height="${Y(band[0]) - Y(band[1])}" class="band"/>`;
  for (let i = 0; i <= 3; i++) {
    const v = maxV * i / 3;
    g += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" class="grid"/><text x="${L - 5}" y="${Y(v) + 4}" class="ax" text-anchor="end">${esc(fmt(v))}</text>`;
  }
  labels.forEach((lb, i) => {
    const x = L + i * bw;
    if (values[i]) g += `<rect x="${x + bw * 0.18}" y="${Y(vals[i])}" width="${bw * 0.64}" height="${Math.max(0, Y(0) - Y(vals[i]))}" rx="3" fill="${colorFn ? colorFn(vals[i], i) : color}"/>`;
    g += `<text x="${x + bw / 2}" y="${height - 6}" class="ax" text-anchor="middle">${esc(lb)}</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${height}" class="chart" role="img">${g}</svg>`;
}

export function ring(score, color, size = 118) {
  const r = 48, c = 2 * Math.PI * r;
  const v = score == null ? 0 : Math.max(0, Math.min(100, score));
  return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" class="ring">
    <circle cx="60" cy="60" r="${r}" class="ring-bg"/>
    <circle cx="60" cy="60" r="${r}" fill="none" stroke="${color}" stroke-width="10" stroke-linecap="round"
      stroke-dasharray="${c * v / 100} ${c}" transform="rotate(-90 60 60)"/>
    <text x="60" y="66" text-anchor="middle" class="ring-num">${score == null ? '–' : Math.round(score)}</text>
  </svg>`;
}

// Thanh ngang với vùng khuyến nghị [min, max]
export function hbars(rows) {
  const maxV = Math.max(...rows.map(r => Math.max(r.value, r.max || 0)), 1) * 1.1;
  return `<div class="hbars">${rows.map(r => {
    const cls = r.value < r.min ? 'low' : r.max && r.value > r.max ? 'high' : 'ok';
    return `<div class="hb"><span class="hb-l">${esc(r.label)}</span><div class="hb-t">
      <i class="hb-band" style="left:${r.min / maxV * 100}%;width:${((r.max || r.min) - r.min) / maxV * 100}%"></i>
      <i class="hb-v ${cls}" style="width:${r.value / maxV * 100}%"></i></div><span class="hb-n">${esc(r.text ?? r.value)}</span></div>`;
  }).join('')}</div>`;
}
