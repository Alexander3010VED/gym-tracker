// Phân tích theo quy tắc, chạy offline hoàn toàn
import {EXERCISES} from './exercises.js';
import {GOALS} from './defaults.js';
import {addDays, diffDays, toDate, avg, sd, clamp, slope, timeToMin, bedNorm, sleepDur, num, signed, fmtDur, minToTime, weekStart} from './util.js';

const EX = new Map(EXERCISES.map(e => [e.id, e]));

// [khóa, nhãn, cơ trong dataset, số set/tuần tối thiểu, tối đa]
export const GROUPS = [
  ['chest', 'Ngực', ['chest'], 10, 20],
  ['back', 'Lưng', ['lats', 'middle back'], 10, 20],
  ['shoulders', 'Vai', ['shoulders'], 8, 16],
  ['biceps', 'Tay trước', ['biceps'], 6, 14],
  ['triceps', 'Tay sau', ['triceps'], 6, 14],
  ['quads', 'Đùi trước', ['quadriceps'], 10, 18],
  ['hams', 'Đùi sau', ['hamstrings'], 8, 16],
  ['glutes', 'Mông', ['glutes'], 6, 16],
  ['calves', 'Bắp chân', ['calves'], 6, 12],
  ['abs', 'Bụng', ['abdominals'], 4, 12],
];
const M2G = {};
for (const [k, , ms] of GROUPS) for (const m of ms) M2G[m] = k;

export const doneSetsOf = it => it.sets.filter(s => s.done);
export const doneSets = w => w.items.reduce((a, it) => a + doneSetsOf(it).length, 0);
export const volumeOf = w => w.items.reduce((a, it) => a + doneSetsOf(it).reduce((b, s) => b + (+s.w || 0) * (+s.r || 0), 0), 0);
// 1RM ước tính (Epley). Bài không tạ: dùng số rep.
export const e1rm = s => (+s.w > 0 ? +s.w * (1 + (+s.r || 0) / 30) : +s.r || 0);

export function muscleSets(workouts, from, to) {
  const out = Object.fromEntries(GROUPS.map(g => [g[0], 0]));
  for (const w of workouts) {
    if (w.date < from || w.date > to) continue;
    for (const it of w.items) {
      const e = EX.get(it.id);
      const n = doneSetsOf(it).length;
      if (!e || !n) continue;
      const prim = new Set(e.primary.map(m => M2G[m]).filter(Boolean));
      const sec = new Set(e.secondary.map(m => M2G[m]).filter(g => g && !prim.has(g)));
      prim.forEach(g => { out[g] += n; });
      sec.forEach(g => { out[g] += n * 0.5; });
    }
  }
  return out;
}

const topRep = t => { const m = String(t || '').match(/(\d+)\s*$/); return m ? +m[1] : null; };

// Quá tải tăng dần (double progression): đạt đỉnh khoảng rep ở mọi set thì tăng tạ
export function suggestNext(e, target, last) {
  if (!last || !last.sets.length || e.kind === 'time') return null;
  const top = topRep(target);
  if (!top || !last.sets.every(s => +s.r >= top)) return null;
  const maxW = Math.max(...last.sets.map(s => +s.w || 0));
  if (e.kind === 'bw' && !maxW) return `Lần trước đạt ${top}+ rep mọi set: đeo thêm tạ hoặc làm chậm hơn`;
  const inc = e.equipment === 'dumbbell' ? 2 : (e.equipment === 'machine' || e.equipment === 'cable') ? 5 : 2.5;
  return `Lần trước đạt ${top} rep mọi set: thử ${num(maxW + inc)} kg`;
}

export function targets(profile, weight) {
  const w = weight || profile.weight;
  const bmr = 10 * w + 6.25 * profile.height - 5 * profile.age + (profile.sex === 'female' ? -161 : 5);
  const tdee = bmr * 1.55;
  const goal = GOALS[profile.goal] || GOALS.recomp;
  return {
    weight: w, bmr: Math.round(bmr), tdee: Math.round(tdee / 50) * 50,
    kcal: Math.round((tdee + goal.kcal) / 50) * 50,
    proteinLo: Math.round(w * 1.6), proteinHi: Math.round(w * 2.2),
    waterL: Math.round(w * 0.035 * 10) / 10,
  };
}

export function bodyFat(rec, profile) {
  const {waist, neck, hip} = rec;
  const h = profile.height;
  if (!waist || !neck || waist <= neck) return null;
  if (profile.sex === 'female') {
    if (!hip) return null;
    return 495 / (1.29579 - 0.35004 * Math.log10(waist + hip - neck) + 0.221 * Math.log10(h)) - 450;
  }
  return 495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(h)) - 450;
}

export const scoreLabel = s => (s == null ? 'Chưa đủ dữ liệu' : s >= 85 ? 'Rất tốt' : s >= 70 ? 'Tốt' : s >= 50 ? 'Trung bình' : 'Cần cải thiện');
export const scoreColor = s => (s == null ? 'var(--muted)' : s >= 70 ? 'var(--good)' : s >= 50 ? 'var(--warn)' : 'var(--bad)');

const durScore = h => (h >= 10 ? 80 : h >= 7.5 ? 100 : h >= 7 ? 85 + (h - 7) * 30 : h >= 6 ? 45 + (h - 6) * 40 : h >= 5 ? 15 + (h - 5) * 30 : 10);

export function weeklyVolume(workouts, t, weeks = 8) {
  const start = weekStart(t);
  return Array.from({length: weeks}, (_, i) => {
    const ws = addDays(start, -7 * (weeks - 1 - i));
    const we = addDays(ws, 6);
    const list = workouts.filter(w => w.date >= ws && w.date <= we);
    return {week: ws, volume: list.reduce((a, w) => a + volumeOf(w), 0), sessions: list.filter(w => doneSets(w) > 0).length};
  });
}

export function analyze({profile, plan, workouts, body, sleep, food, today: t}) {
  const created = profile.created || t;
  const from7 = addDays(t, -6);
  const dw = workouts.filter(w => doneSets(w) > 0);
  const parts = {};
  const recs = [];

  // 1. Độ đều đặn: buổi đã tập so với lịch (6 ngày trước + hôm nay nếu đã tập)
  let planned = 0, doneN = 0;
  for (let i = 6; i >= 0; i--) {
    const d = addDays(t, -i);
    if (d < created) continue;
    const isPlanned = plan.week[toDate(d).getDay()] !== 'rest';
    const did = dw.some(w => w.date === d);
    if (i === 0 && !did) continue;
    if (isPlanned) planned++;
    if (did) doneN++;
  }
  if (planned) {
    const s = clamp(doneN / planned * 100, 0, 100);
    parts.training = {score: s, label: 'Đều đặn', text: `Đã tập ${doneN}/${planned} buổi theo lịch trong 7 ngày qua.`};
    if (s < 70) recs.push('Bạn đang tập thiếu buổi so với lịch. Đi đủ buổi quan trọng hơn tập nặng: nếu bận, làm bản rút gọn 3–4 bài chính.');
  }

  // 2. Khối lượng theo nhóm cơ (set/tuần), tỷ lệ theo số ngày đã dùng app
  const span = clamp(diffDays(t, created) + 1, 1, 7) / 7;
  const ms = muscleSets(workouts, from7, t);
  const volume = GROUPS.map(([k, label, , min, max]) => ({key: k, label, sets: ms[k], min, max}));
  if (dw.some(w => w.date >= from7)) {
    const s = avg(volume.map(v => clamp(v.sets / (v.min * span), 0, 1) * 100));
    parts.volume = {score: s, label: 'Khối lượng', text: `${volume.filter(v => v.sets >= v.min * span).length}/${volume.length} nhóm cơ đạt số set khuyến nghị.`};
    if (span === 1) {
      const low = volume.filter(v => v.sets < v.min);
      const high = volume.filter(v => v.sets > v.max);
      if (low.length) recs.push(`Nhóm cơ còn thiếu set trong tuần: ${low.map(v => `${v.label} (${num(v.sets)}/${v.min})`).join(', ')}. Thêm 2–3 set hoặc 1 bài cho nhóm này.`);
      if (high.length) recs.push(`${high.map(v => v.label).join(', ')} đã vượt ${high[0].max} set/tuần. Nhiều hơn chưa chắc tốt hơn: cân nhắc giảm để phục hồi.`);
    }
  }

  // 3. Tiến bộ sức mạnh: 1RM ước tính 14 ngày gần nhất so với 15–42 ngày trước
  const progress = [];
  const recentIds = new Set(dw.filter(w => w.date > addDays(t, -14)).flatMap(w => w.items.filter(it => doneSetsOf(it).length).map(it => it.id)));
  for (const id of recentIds) {
    const e = EX.get(id);
    if (!e || e.kind === 'time') continue;
    const best = (a, b) => Math.max(0, ...dw.filter(w => w.date >= a && w.date <= b)
      .flatMap(w => w.items.filter(it => it.id === id).flatMap(doneSetsOf)).map(e1rm));
    const recent = best(addDays(t, -13), t), prev = best(addDays(t, -41), addDays(t, -14));
    if (recent && prev) progress.push({id, name: e.vi, recent, prev, pct: (recent - prev) / prev * 100, bw: e.kind === 'bw'});
  }
  progress.sort((a, b) => b.pct - a.pct);
  if (progress.length) {
    const p = avg(progress.map(x => x.pct));
    parts.progress = {score: clamp(60 + p * 8, 20, 100), label: 'Tiến bộ', text: `Sức mạnh ước tính ${signed(p)}% so với 2–6 tuần trước (${progress.length} bài).`};
    const stall = progress.filter(x => x.pct <= 0).slice(0, 3);
    if (stall.length) recs.push(`Đang chững lại: ${stall.map(x => x.name).join(', ')}. Thử tăng 1–2 rep mỗi set trước khi tăng tạ, ngủ đủ, ăn đủ protein.`);
  }

  // RPE cao liên tục → gợi ý deload
  const rpes = dw.filter(w => w.rpe).slice(-4).map(w => +w.rpe);
  if (rpes.length >= 3 && avg(rpes) >= 9) recs.push('3–4 buổi gần nhất đều rất nặng (RPE ≥ 9). Cân nhắc 1 tuần deload: giữ bài, giảm ~40% số set.');

  // 4. Giấc ngủ
  const s7 = sleep.filter(s => s.date >= from7 && s.date <= t && s.bed && s.wake);
  let sleepStats = null;
  if (s7.length) {
    const durs = s7.map(s => sleepDur(s.bed, s.wake));
    const wakes = s7.map(s => timeToMin(s.wake));
    const beds = s7.map(s => bedNorm(s.bed));
    sleepStats = {avgDur: avg(durs), wakeSd: sd(wakes), avgWake: avg(wakes), avgBed: avg(beds), n: s7.length};
  }
  if (sleepStats && sleepStats.n >= 3) {
    const h = sleepStats.avgDur / 60;
    let s = durScore(h);
    const notes = [`Ngủ trung bình ${fmtDur(sleepStats.avgDur)}/đêm`, `đi ngủ ~${minToTime(sleepStats.avgBed)}`, `dậy ~${minToTime(sleepStats.avgWake)}`];
    if (sleepStats.wakeSd > 90) { s -= 25; notes.push('giờ dậy rất thất thường'); }
    else if (sleepStats.wakeSd > 60) { s -= 15; notes.push('giờ dậy chưa đều'); }
    if (sleepStats.avgBed > 1440 + 30) s -= 10;
    parts.sleep = {score: clamp(s, 0, 100), label: 'Giấc ngủ', text: notes.join(', ') + '.'};
    if (h < 7) recs.push(`Ngủ ${fmtDur(sleepStats.avgDur)} là thiếu cho mục tiêu tăng cơ. Cơ phát triển khi nghỉ: nhắm 7,5–9 tiếng.`);
    if (sleepStats.wakeSd > 60) recs.push('Giờ thức dậy lệch nhau hơn 1 tiếng giữa các ngày. Giữ giờ dậy cố định (cả cuối tuần) giúp ngủ sâu hơn.');
    if (sleepStats.avgBed > 1440 + 30) recs.push(`Bạn thường ngủ sau ${minToTime(sleepStats.avgBed)}. Lùi giờ ngủ về trước 23:30 để hồi phục tốt hơn.`);
  }

  // 5. Cơ thể: tốc độ thay đổi cân nặng theo mục tiêu
  const goal = GOALS[profile.goal] || GOALS.recomp;
  const bw = body.filter(b => b.weight && diffDays(t, b.date) <= 27 && b.date <= t);
  const weights = body.filter(b => b.weight);
  const curW = weights.length ? +weights[weights.length - 1].weight : profile.weight;
  let bodyStats = {curW};
  if (bw.length >= 3 && diffDays(bw[bw.length - 1].date, bw[0].date) >= 10) {
    const kgWeek = slope(bw.map(b => [diffDays(b.date, bw[0].date), +b.weight])) * 7;
    const pct = kgWeek / curW * 100;
    const [lo, hi] = goal.rate;
    const dist = pct < lo ? lo - pct : pct > hi ? pct - hi : 0;
    let s = 100 - dist * 150;
    let text = `Cân nặng thay đổi ${signed(kgWeek, 2)} kg/tuần (${signed(pct, 2)}%). Mục tiêu: ${signed(lo, 2)}% đến ${signed(hi, 2)}%/tuần.`;
    bodyStats = {...bodyStats, kgWeek, pct};
    const ws = body.filter(b => b.waist && diffDays(t, b.date) <= 35);
    if (ws.length >= 2 && diffDays(ws[ws.length - 1].date, ws[0].date) >= 7) {
      const waistMonth = slope(ws.map(b => [diffDays(b.date, ws[0].date), +b.waist])) * 30;
      bodyStats.waistMonth = waistMonth;
      text += ` Vòng eo ${signed(waistMonth)} cm/tháng.`;
      if (waistMonth > 1.5 && kgWeek > 0) { s -= 20; recs.push('Cân tăng kèm vòng eo tăng nhanh: có thể đang tích mỡ. Giảm khoảng 200 kcal/ngày, giữ nguyên protein.'); }
      if (waistMonth < -0.5 && kgWeek >= 0) recs.push('Eo nhỏ đi trong khi cân giữ hoặc tăng: dấu hiệu tốt của tăng cơ, giảm mỡ.');
    }
    parts.body = {score: clamp(s, 0, 100), label: 'Cơ thể', text};
    if (pct < lo) recs.push(`Cân nặng đang ${kgWeek < 0 ? 'giảm' : 'tăng chậm'} (${signed(kgWeek, 2)} kg/tuần). Muốn to ra, cần ăn thêm khoảng 200–300 kcal/ngày (thêm 1 bữa phụ: sữa, chuối, yến mạch, trứng).`);
    if (pct > hi) recs.push(`Cân tăng nhanh (${signed(kgWeek, 2)} kg/tuần), dễ tích mỡ. Giảm nhẹ tinh bột hoặc đồ ngọt.`);
  } else {
    recs.push('Cân mỗi sáng sau khi đi vệ sinh, trước khi ăn, ít nhất 3 lần/tuần. App cần khoảng 10 ngày dữ liệu để đánh giá xu hướng.');
  }
  if (!body.some(b => b.waist && b.neck)) recs.push('Khi có thước dây, đo vòng eo và cổ để app ước tính % mỡ. Đây là cách phân biệt tăng cơ hay tăng mỡ.');

  // 6. Ăn uống (tham khảo)
  const f7 = food.filter(f => f.date >= from7 && f.date <= t && f.protein);
  if (f7.length >= 3) {
    const map = {du: 100, vua: 60, thieu: 20};
    const s = avg(f7.map(f => map[f.protein] ?? 50));
    parts.food = {score: s, label: 'Ăn uống', text: `Protein: ${f7.filter(f => f.protein === 'du').length}/${f7.length} ngày ghi nhận đủ.`};
    if (s < 70) recs.push('Nhiều ngày thiếu protein. Mỗi bữa nên có 1 phần đạm cỡ lòng bàn tay (thịt, cá, trứng, đậu phụ); thêm sữa hoặc whey nếu cần.');
  }

  // 7. Ảnh body
  // (gọi từ ngoài: số ngày từ ảnh gần nhất)

  const W = {training: 30, progress: 20, volume: 15, sleep: 20, body: 10, food: 5};
  const keys = Object.keys(parts);
  const total = keys.length ? keys.reduce((a, k) => a + parts[k].score * W[k], 0) / keys.reduce((a, k) => a + W[k], 0) : null;

  return {
    total, parts, volume, progress, recs, sleepStats, bodyStats,
    targets: targets(profile, curW),
    sessions30: dw.filter(w => diffDays(t, w.date) < 30).length,
    planned, doneN,
  };
}
