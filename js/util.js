export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

export const iso = d => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
};
export const today = () => iso(new Date());
export const toDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return iso(d); };
export const diffDays = (a, b) => Math.round((toDate(a) - toDate(b)) / 864e5);
export const weekStart = s => addDays(s, -((toDate(s).getDay() + 6) % 7));

const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
export const WD_LONG = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
export const fmtDate = s => { const d = toDate(s); return `${WD[d.getDay()]}, ${d.getDate()}/${d.getMonth() + 1}`; };
export const fmtShort = s => { const d = toDate(s); return `${d.getDate()}/${d.getMonth() + 1}`; };

export const num = (v, digits = 1) => {
  if (v === null || v === undefined || Number.isNaN(v)) return '–';
  return Number(v).toLocaleString('vi-VN', {maximumFractionDigits: digits});
};
export const signed = (v, digits = 1) => (v > 0 ? '+' : '') + num(v, digits);

export const timeToMin = t => { if (!t) return null; const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export const minToTime = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
export const fmtDur = m => (m == null ? '–' : `${Math.floor(m / 60)}h${String(Math.round(m % 60)).padStart(2, '0')}`);
export const sleepDur = (bed, wake) => { let d = timeToMin(wake) - timeToMin(bed); if (d <= 0) d += 1440; return d; };
// Giờ đi ngủ quy về thang liên tục (21:00 → 1260, 01:00 → 1500) để tính trung bình qua nửa đêm
export const bedNorm = t => { const m = timeToMin(t); return m < 720 ? m + 1440 : m; };

export const avg = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
export const sd = a => { if (a.length < 2) return 0; const m = avg(a); return Math.sqrt(avg(a.map(x => (x - m) ** 2))); };
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const byDate = (a, b) => a.date.localeCompare(b.date);

// Hồi quy tuyến tính: trả về độ dốc (đơn vị y / ngày)
export function slope(points) {
  if (points.length < 2) return 0;
  const mx = avg(points.map(p => p[0])), my = avg(points.map(p => p[1]));
  let n = 0, d = 0;
  for (const [x, y] of points) { n += (x - mx) * (y - my); d += (x - mx) ** 2; }
  return d ? n / d : 0;
}
