import {db, DATA_STORES} from './db.js';
import {EXERCISES, MUSCLE_VI, GROUP_VI} from './exercises.js';
import {DEFAULT_PLAN, DEFAULT_PROFILE, GOALS} from './defaults.js';
import {analyze, suggestNext, doneSets, doneSetsOf, volumeOf, bodyFat, scoreLabel, scoreColor, weeklyVolume, targets} from './analysis.js';
import {lineChart, barChart, ring, hbars} from './charts.js';
import {esc, today, toDate, addDays, diffDays, fmtDate, fmtShort, num, signed, fmtDur, sleepDur, bedNorm, timeToMin, minToTime, byDate, avg, WD_LONG} from './util.js';

const main = document.getElementById('main');
const titleEl = document.getElementById('title');
const S = {profile: null, plan: null, ex: new Map(EXERCISES.map(e => [e.id, e]))};
const VERSION = '1.0.0';

/* ---------- tiện ích giao diện ---------- */
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove('show'), 1800);
}
const go = h => { if (location.hash === h) route(); else location.hash = h; };
const numIn = v => { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) ? n : ''; };
const kg = v => `${num(v)} kg`;
const tile = (label, value, sub = '', color = '') => `<div class="tile"><span>${label}</span><b ${color ? `style="color:${color}"` : ''}>${value}</b>${sub ? `<small>${sub}</small>` : ''}</div>`;
const savePlan = () => db.put('kv', S.plan, 'plan');
const saveProfile = () => db.put('kv', S.profile, 'profile');

async function loadAll() {
  const [workouts, body, sleep, food] = await Promise.all(DATA_STORES.map(s => db.all(s)));
  return {workouts: workouts.sort(byDate), body: body.sort(byDate), sleep: sleep.sort(byDate), food: food.sort(byDate)};
}

let objectUrls = [];
function freeUrls() { objectUrls.forEach(u => URL.revokeObjectURL(u)); objectUrls = []; }
function blobUrl(b) { const u = URL.createObjectURL(b); objectUrls.push(u); return u; }

/* ---------- router ---------- */
const VIEWS = {
  dashboard: ['Tổng quan', renderDash], train: ['Tập luyện', renderTrain], body: ['Cơ thể', renderBody],
  life: ['Ngủ & Ăn', renderLife], report: ['Đánh giá', renderReport], settings: ['Cài đặt', renderSettings],
};
async function route() {
  const [path, q] = location.hash.replace(/^#\/?/, '').split('?');
  const name = VIEWS[path] ? path : 'dashboard';
  titleEl.textContent = VIEWS[name][0];
  document.querySelectorAll('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.v === name));
  main.onclick = main.oninput = main.onchange = null;
  document.querySelectorAll('.modal').forEach(m => m.remove());
  freeUrls();
  try {
    await VIEWS[name][1](new URLSearchParams(q || ''));
  } catch (err) {
    console.error(err);
    main.innerHTML = `<div class="card err">Có lỗi: ${esc(err.message)}</div>`;
  }
}

/* ======================================================
   TỔNG QUAN
   ====================================================== */
async function renderDash() {
  const t = today();
  const data = await loadAll();
  const a = analyze({profile: S.profile, plan: S.plan, ...data, today: t});
  const tplKey = S.plan.week[toDate(t).getDay()];
  const tpl = S.plan.templates[tplKey];
  const tw = data.workouts.find(w => w.date === t);
  const todayDone = tw ? doneSets(tw) : 0;
  const weights = data.body.filter(b => b.weight);
  const w30 = weights.filter(b => diffDays(t, b.date) <= 30);
  const wk = weeklyVolume(data.workouts, t, 8);
  const lastBackup = await db.get('kv', 'lastBackup');
  const photos = await db.all('photos');
  const lastPhoto = photos.map(p => p.date).sort().pop();
  const tips = [...a.recs];
  if (!lastPhoto || diffDays(t, lastPhoto) >= 14) tips.push('Chụp ảnh body (trước, nghiêng, sau) mỗi 2 tuần, cùng giờ và ánh sáng, để so sánh trực quan.');

  main.innerHTML = `
  <div class="card score">
    ${ring(a.total, scoreColor(a.total))}
    <div class="grow">
      <small class="muted">Điểm 7 ngày qua</small>
      <h2 style="color:${scoreColor(a.total)}">${scoreLabel(a.total)}</h2>
      ${Object.values(a.parts).map(p => `<div class="mini"><span>${p.label}</span><i><b style="width:${p.score}%;background:${scoreColor(p.score)}"></b></i><em>${Math.round(p.score)}</em></div>`).join('') || '<p class="muted">Ghi buổi tập, cân nặng và giấc ngủ vài ngày để có điểm.</p>'}
    </div>
  </div>

  <a class="card today" href="#/train">
    <div><small class="muted">${fmtDate(t)}</small>
    <h3>${tplKey === 'rest' ? 'Ngày nghỉ' : esc(tpl?.name || 'Tự chọn')}</h3>
    <span class="muted">${todayDone ? `Đã xong ${todayDone} set · ${kg(volumeOf(tw))}` : tplKey === 'rest' ? 'Phục hồi: ngủ đủ, ăn đủ protein' : `${tpl?.items.length || 0} bài tập`}</span></div>
    <span class="btn sm">${todayDone ? 'Tiếp tục' : tplKey === 'rest' ? 'Xem' : 'Bắt đầu'}</span>
  </a>

  <div class="tiles">
    ${tile('Buổi tập tuần này', `${wk[wk.length - 1].sessions}`, `${a.sessions30} buổi / 30 ngày`)}
    ${tile('Cân nặng', weights.length ? kg(weights[weights.length - 1].weight) : '–', a.bodyStats.kgWeek != null ? `${signed(a.bodyStats.kgWeek, 2)} kg/tuần` : 'chưa đủ dữ liệu xu hướng')}
    ${tile('Ngủ TB 7 ngày', a.sleepStats ? fmtDur(a.sleepStats.avgDur) : '–', a.sleepStats ? `dậy ~${minToTime(a.sleepStats.avgWake)}` : 'chưa ghi')}
    ${tile('Protein / ngày', `${a.targets.proteinLo}–${a.targets.proteinHi} g`, `~${num(a.targets.kcal, 0)} kcal (tham khảo)`)}
  </div>

  <div class="card"><h3>Volume theo tuần <small class="muted">(tấn)</small></h3>
    ${barChart({labels: wk.map(x => fmtShort(x.week)), values: wk.map(x => x.volume / 1000), fmt: v => num(v)})}</div>

  <div class="card"><h3>Cân nặng 30 ngày</h3>
    ${lineChart({series: [{points: w30.map(b => [b.date, +b.weight]), color: 'var(--acc2)'}], fmt: v => num(v)})}</div>

  <div class="card"><h3>Gợi ý</h3><ul class="recs">${tips.slice(0, 4).map(r => `<li>${esc(r)}</li>`).join('')}</ul>
    <a href="#/report" class="link">Xem đánh giá đầy đủ ›</a></div>

  ${!lastBackup || Date.now() - lastBackup > 7 * 864e5 ? `<a class="card warnbox" href="#/settings">Dữ liệu chỉ nằm trên điện thoại. ${lastBackup ? 'Đã hơn 7 ngày chưa sao lưu.' : 'Bạn chưa sao lưu lần nào.'} Bấm để sao lưu ›</a>` : ''}
  `;
}

/* ======================================================
   TẬP LUYỆN
   ====================================================== */
let T = null;
let saveTimer = null;

function lastFor(id, hist) {
  for (let i = hist.length - 1; i >= 0; i--) {
    const it = hist[i].items.find(x => x.id === id && x.sets.some(s => s.done));
    if (it) return {date: hist[i].date, sets: doneSetsOf(it)};
  }
  return null;
}
function newItem(id, n, reps, hist) {
  const last = lastFor(id, hist);
  const sets = [];
  for (let i = 0; i < n; i++) {
    const ls = last?.sets[Math.min(i, last.sets.length - 1)];
    sets.push({w: ls?.w ?? '', r: ls?.r ?? '', done: false});
  }
  return {id, target: reps, sets};
}
function fromTemplate(date, key, hist) {
  const tpl = S.plan.templates[key];
  return {date, tpl: key, items: (tpl ? tpl.items : []).filter(it => S.ex.has(it.id)).map(it => newItem(it.id, it.sets, it.reps, hist)), rpe: '', note: ''};
}
function saveWorkout(now = false) {
  clearTimeout(saveTimer);
  const w = T.w;
  const run = () => db.put('workouts', {...w, saved: true}).then(() => { w.saved = true; });
  if (now) return run();
  saveTimer = setTimeout(run, 400);
}

async function renderTrain(p) {
  const date = p.get('d') || today();
  const all = (await db.all('workouts')).sort(byDate);
  const hist = all.filter(x => x.date < date);
  const w = all.find(x => x.date === date) || fromTemplate(date, S.plan.week[toDate(date).getDay()], hist);
  T = {w, hist, date};
  drawTrain();
  main.onclick = onTrainClick;
  main.oninput = onTrainInput;
  main.onchange = onTrainChange;
}

const setTxt = (e, s) => (e.kind === 'time' ? `${s.r}s` : +s.w ? `${num(s.w)}×${s.r}` : `${s.r}`);

function exCard(it, i) {
  const e = S.ex.get(it.id);
  if (!e) return '';
  const last = lastFor(it.id, T.hist);
  const sug = suggestNext(e, it.target, last);
  const isT = e.kind === 'time', isB = e.kind === 'bw';
  return `<div class="ex card" data-i="${i}">
    <div class="ex-top">
      <img class="ex-img" src="${e.imgs[0]}" data-alt="${e.imgs[1] || e.imgs[0]}" data-act="img" alt="${esc(e.vi)}" loading="lazy">
      <div class="ex-info"><b>${esc(e.vi)}</b><small>${esc(e.en)}</small>
        <div class="chips">${e.primary.map(m => `<span class="chip p">${MUSCLE_VI[m] || m}</span>`).join('')}${e.secondary.map(m => `<span class="chip">${MUSCLE_VI[m] || m}</span>`).join('')}</div>
      </div>
      <button class="icon sm" data-act="rmex" aria-label="Xóa bài">✕</button>
    </div>
    <div class="meta">Mục tiêu ${it.sets.length}×${esc(it.target || '')}${isT ? ' giây' : ' rep'}${last ? ` · Lần trước ${fmtShort(last.date)}: ${last.sets.map(s => setTxt(e, s)).join(', ')}` : ''}</div>
    ${sug ? `<div class="hint">↑ ${esc(sug)}</div>` : ''}
    <div class="sets">
      <div class="set sh"><span>Set</span><span>${isT ? '' : isB ? '+kg' : 'kg'}</span><span>${isT ? 'giây' : 'rep'}</span><span></span></div>
      ${it.sets.map((s, j) => `<div class="set ${s.done ? 'done' : ''}" data-j="${j}"><span>${j + 1}</span>
        ${isT ? '<span></span>' : `<input inputmode="decimal" data-f="w" value="${s.w}" placeholder="0" aria-label="kg set ${j + 1}">`}
        <input inputmode="numeric" data-f="r" value="${s.r}" placeholder="${isT ? '60' : '10'}" aria-label="${isT ? 'giây' : 'rep'} set ${j + 1}">
        <button class="tick" data-act="tick" aria-label="Xong set ${j + 1}">${s.done ? '✓' : ''}</button></div>`).join('')}
    </div>
    <div class="row gap"><button class="btn sm ghost" data-act="addset">+ Set</button><button class="btn sm ghost" data-act="delset">− Set</button></div>
  </div>`;
}

function drawTrain() {
  const {w, date} = T;
  const total = w.items.reduce((a, it) => a + it.sets.length, 0);
  const done = doneSets(w);
  const mins = w.start && w.end ? Math.round((w.end - w.start) / 60000) : 0;
  const opts = Object.entries(S.plan.templates).map(([k, t]) => `<option value="${k}" ${k === w.tpl ? 'selected' : ''}>${esc(t.name)}</option>`).join('');
  main.innerHTML = `
  <div class="datebar"><button class="icon" data-act="prev" aria-label="Ngày trước">‹</button>
    <div><b>${fmtDate(date)}</b><small>${date === today() ? 'Hôm nay' : date < today() ? 'Đã qua' : 'Sắp tới'}</small></div>
    <button class="icon" data-act="next" aria-label="Ngày sau">›</button></div>
  <label class="card">Buổi tập
    <select data-act="tpl"><option value="rest" ${w.tpl === 'rest' ? 'selected' : ''}>Nghỉ</option>${opts}<option value="custom" ${w.tpl === 'custom' ? 'selected' : ''}>Tự chọn</option></select></label>
  <div class="progress"><div><b>${done}/${total}</b> set</div><div><b>${num(volumeOf(w), 0)}</b> kg</div><div>${mins ? `<b>${mins}</b> phút` : ''}</div>
    <div class="bar"><i style="width:${total ? done / total * 100 : 0}%"></i></div></div>
  ${w.items.length ? w.items.map(exCard).join('') : `<div class="empty">${w.tpl === 'rest' ? 'Hôm nay nghỉ. Ngủ đủ và ăn đủ protein để cơ phát triển.' : 'Chưa có bài nào.'}</div>`}
  <button class="btn ghost full" data-act="add">+ Thêm bài tập</button>
  <div class="card">
    <label>Mức độ nặng của buổi (RPE)</label>
    <div class="seg">${[5, 6, 7, 8, 9, 10].map(v => `<button data-act="rpe" data-v="${v}" class="${+w.rpe === v ? 'on' : ''}">${v}</button>`).join('')}</div>
    <small class="muted">5 = nhẹ nhàng · 8 = còn 2 rep dự trữ · 10 = kiệt sức</small>
    <label>Ghi chú<textarea data-f="note" rows="2" placeholder="Cảm nhận, đau mỏi, năng lượng...">${esc(w.note)}</textarea></label>
  </div>
  ${w.saved ? '<button class="btn danger ghost full" data-act="delw">Xóa buổi tập này</button>' : ''}`;
}

function onTrainInput(e) {
  const f = e.target.dataset.f;
  if (!f) return;
  if (f === 'note') { T.w.note = e.target.value; saveWorkout(); return; }
  const i = +e.target.closest('.ex').dataset.i, j = +e.target.closest('.set').dataset.j;
  T.w.items[i].sets[j][f] = numIn(e.target.value);
  saveWorkout();
}

async function onTrainChange(e) {
  if (e.target.dataset.act !== 'tpl') return;
  const key = e.target.value;
  if (doneSets(T.w) && !confirm('Buổi này đã có set hoàn thành. Đổi buổi tập sẽ thay danh sách bài. Tiếp tục?')) { drawTrain(); return; }
  if (key === 'custom') T.w.tpl = 'custom';
  else T.w = {...fromTemplate(T.date, key, T.hist), note: T.w.note, rpe: T.w.rpe, saved: T.w.saved};
  await saveWorkout(true);
  drawTrain();
}

async function onTrainClick(e) {
  const b = e.target.closest('[data-act]');
  if (!b || b.tagName === 'SELECT') return;
  const act = b.dataset.act;
  const card = b.closest('.ex');
  const i = card ? +card.dataset.i : -1;
  const it = T.w.items[i];
  switch (act) {
    case 'prev': case 'next':
      await saveWorkout(true).catch(() => {});
      return go(`#/train?d=${addDays(T.date, act === 'prev' ? -1 : 1)}`);
    case 'img': { const s = b.getAttribute('src'); b.src = b.dataset.alt; b.dataset.alt = s; return; }
    case 'tick': {
      const j = +b.closest('.set').dataset.j;
      const s = it.sets[j];
      const row = b.closest('.set');
      const rIn = row.querySelector('[data-f="r"]'), wIn = row.querySelector('[data-f="w"]');
      if (!s.done) {
        const prev = it.sets[j - 1];
        if (wIn && s.w === '') s.w = numIn(wIn.value) !== '' ? numIn(wIn.value) : prev?.w ?? '';
        if (s.r === '') s.r = numIn(rIn.value) !== '' ? numIn(rIn.value) : prev?.r || numIn(rIn.placeholder);
        if (!s.r) { toast('Nhập số rep trước'); rIn.focus(); return; }
      }
      s.done = !s.done;
      if (s.done) { T.w.start = T.w.start || Date.now(); T.w.end = Date.now(); }
      if (navigator.vibrate) navigator.vibrate(15);
      break;
    }
    case 'addset': { const l = it.sets[it.sets.length - 1] || {w: '', r: ''}; it.sets.push({w: l.w, r: l.r, done: false}); break; }
    case 'delset': if (it.sets.length > 1) it.sets.pop(); break;
    case 'rmex':
      if (!confirm(`Bỏ "${S.ex.get(it.id)?.vi}" khỏi buổi này?`)) return;
      T.w.items.splice(i, 1);
      break;
    case 'add':
      openPicker(id => { T.w.items.push(newItem(id, 3, '8-12', T.hist)); if (T.w.tpl === 'rest') T.w.tpl = 'custom'; saveWorkout(true); drawTrain(); });
      return;
    case 'rpe': T.w.rpe = +b.dataset.v; break;
    case 'delw':
      if (!confirm('Xóa toàn bộ dữ liệu buổi tập ngày này?')) return;
      await db.del('workouts', T.date);
      T.w = fromTemplate(T.date, S.plan.week[toDate(T.date).getDay()], T.hist);
      drawTrain();
      toast('Đã xóa');
      return;
    default: return;
  }
  await saveWorkout(true);
  drawTrain();
}

function openPicker(onPick) {
  const ov = document.createElement('div');
  ov.className = 'modal';
  let g = 'all', q = '';
  ov.innerHTML = `<div class="sheet"><div class="sheet-h"><b>Chọn bài tập</b><button class="icon" data-x aria-label="Đóng">✕</button></div>
    <input type="search" class="search" placeholder="Tìm bài (tiếng Việt hoặc Anh)...">
    <div class="seg wrap">${['all', ...Object.keys(GROUP_VI)].map(k => `<button data-g="${k}" class="${k === 'all' ? 'on' : ''}">${k === 'all' ? 'Tất cả' : GROUP_VI[k]}</button>`).join('')}</div>
    <div class="list"></div></div>`;
  const draw = () => {
    const list = EXERCISES.filter(e => (g === 'all' || e.group === g) && (!q || `${e.vi} ${e.en}`.toLowerCase().includes(q)));
    ov.querySelector('.list').innerHTML = list.map(e => `<button class="pick" data-id="${e.id}"><img src="${e.imgs[0]}" loading="lazy" alt=""><span><b>${esc(e.vi)}</b><small>${e.primary.map(m => MUSCLE_VI[m] || m).join(', ')}</small></span></button>`).join('') || '<div class="empty">Không tìm thấy</div>';
  };
  document.body.append(ov);
  draw();
  ov.onclick = e => {
    if (e.target === ov || e.target.closest('[data-x]')) return ov.remove();
    const gb = e.target.closest('[data-g]');
    if (gb) { g = gb.dataset.g; ov.querySelectorAll('[data-g]').forEach(x => x.classList.toggle('on', x === gb)); draw(); return; }
    const pk = e.target.closest('.pick');
    if (pk) { ov.remove(); onPick(pk.dataset.id); }
  };
  ov.querySelector('.search').oninput = e => { q = e.target.value.toLowerCase().trim(); draw(); };
}

/* ======================================================
   CƠ THỂ
   ====================================================== */
const MEAS = [['waist', 'Vòng eo'], ['neck', 'Vòng cổ'], ['chest', 'Vòng ngực'], ['arm', 'Bắp tay (gồng)'], ['thigh', 'Vòng đùi'], ['hip', 'Vòng mông']];
const POSE = {front: 'Trước', side: 'Nghiêng', back: 'Sau'};

async function renderBody(p) {
  const d = p.get('d') || today();
  const body = (await db.all('body')).sort(byDate);
  const photos = (await db.all('photos')).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  const cur = body.find(b => b.date === d) || {date: d};
  const weights = body.filter(b => b.weight);
  const lastW = weights[weights.length - 1];
  const w30 = weights.filter(b => diffDays(today(), b.date) <= 30);
  const lastM = [...body].reverse().find(b => b.waist && b.neck);
  const bf = lastM ? bodyFat(lastM, S.profile) : null;
  const wNow = lastW ? +lastW.weight : S.profile.weight;
  const bmi = wNow / (S.profile.height / 100) ** 2;
  const ffmi = bf != null ? wNow * (1 - bf / 100) / (S.profile.height / 100) ** 2 : null;
  const first30 = w30[0];
  const ma = weights.map(b => [b.date, avg(weights.filter(x => diffDays(b.date, x.date) >= 0 && diffDays(b.date, x.date) < 7).map(x => +x.weight))]);
  const waists = body.filter(b => b.waist);

  main.innerHTML = `
  <div class="card">
    <div class="grid2">
      <label>Ngày<input type="date" data-act="date" value="${d}" max="${today()}"></label>
      <label>Cân nặng (kg)<input inputmode="decimal" data-b="weight" value="${cur.weight ?? ''}" placeholder="${lastW?.weight ?? ''}"></label>
    </div>
    <details ${MEAS.some(([k]) => cur[k]) ? 'open' : ''}><summary>Số đo bằng thước dây (cm)</summary>
      <div class="grid2">${MEAS.map(([k, l]) => `<label>${l}<input inputmode="decimal" data-b="${k}" value="${cur[k] ?? ''}"></label>`).join('')}</div>
      <p class="muted sm">Đo buổi sáng trước khi ăn. Eo: ngang rốn, thả lỏng bụng. Cổ: ngay dưới yết hầu.</p>
    </details>
    <button class="btn full" data-act="save">Lưu chỉ số</button>
  </div>

  <div class="tiles">
    ${tile('Cân nặng', lastW ? kg(lastW.weight) : kg(S.profile.weight), first30 && lastW && first30 !== lastW ? `${signed(lastW.weight - first30.weight)} kg / 30 ngày` : '')}
    ${tile('BMI', num(bmi), bmi < 18.5 ? 'thiếu cân' : bmi < 23 ? 'bình thường (chuẩn châu Á)' : bmi < 25 ? 'hơi cao (chuẩn châu Á)' : 'cao')}
    ${tile('% mỡ ước tính', bf != null ? `${num(bf)}%` : '–', bf != null ? `đo ${fmtShort(lastM.date)} · công thức US Navy` : 'cần vòng eo + cổ')}
    ${tile('FFMI', ffmi != null ? num(ffmi) : '–', ffmi != null ? 'chỉ số khối cơ (18–20: trung bình, 22+: rất tốt)' : 'cần % mỡ')}
  </div>

  <div class="card"><h3>Cân nặng</h3>
    ${lineChart({series: [{points: weights.map(b => [b.date, +b.weight]), color: 'var(--muted)', width: 1.4}, {points: ma, color: 'var(--acc2)', dots: false}], fmt: v => num(v)})}
    <small class="muted">Đường xanh: trung bình 7 ngày (xu hướng thật, bỏ dao động nước)</small></div>
  ${waists.length ? `<div class="card"><h3>Vòng eo</h3>${lineChart({series: [{points: waists.map(b => [b.date, +b.waist]), color: 'var(--warn)'}], fmt: v => num(v)})}</div>` : ''}

  <div class="card"><h3>Ảnh body</h3>
    <div class="row gap wrap">
      <select data-p="pose">${Object.entries(POSE).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>
      <label class="btn sm">+ Thêm ảnh<input type="file" accept="image/*" data-act="photo" hidden></label>
      ${photos.length >= 2 ? '<button class="btn sm ghost" data-act="compare">So sánh</button>' : ''}
    </div>
    <p class="muted sm">Ảnh lưu trong app, ngày ảnh = ngày đang chọn ở trên. Chụp cùng giờ, cùng ánh sáng, cùng tư thế.</p>
    <div class="photos">${photos.map(ph => `<figure data-pid="${ph.id}"><img alt=""><figcaption>${fmtShort(ph.date)} · ${POSE[ph.pose] || ''}</figcaption></figure>`).join('') || '<div class="empty sm">Chưa có ảnh</div>'}</div>
  </div>

  <div class="card"><h3>Lịch sử</h3>
    <div class="hist">${[...body].reverse().slice(0, 30).map(b => `<a href="#/body?d=${b.date}" class="hrow"><span>${fmtDate(b.date)}</span><span>${b.weight ? kg(b.weight) : ''}</span><span class="muted">${MEAS.filter(([k]) => b[k]).map(([k, l]) => `${l.split(' ').pop()} ${num(b[k])}`).join(' · ')}</span></a>`).join('') || '<div class="empty sm">Chưa có</div>'}</div>
  </div>`;

  main.querySelectorAll('.photos figure').forEach(f => {
    const ph = photos.find(x => x.id === +f.dataset.pid);
    if (ph?.blob) f.querySelector('img').src = blobUrl(ph.blob);
  });

  main.onchange = async e => {
    if (e.target.dataset.act === 'date') return go(`#/body?d=${e.target.value}`);
    if (e.target.dataset.act === 'photo' && e.target.files[0]) {
      try {
        const blob = await resizeImage(e.target.files[0]);
        await db.put('photos', {date: d, pose: main.querySelector('[data-p="pose"]').value, blob});
        toast('Đã lưu ảnh');
        route();
      } catch (err) { toast('Không đọc được ảnh'); console.error(err); }
    }
  };
  main.onclick = async e => {
    const b = e.target.closest('[data-act],figure[data-pid]');
    if (!b) return;
    if (b.dataset.act === 'save') {
      const rec = {date: d};
      main.querySelectorAll('[data-b]').forEach(i => { const v = numIn(i.value); if (v !== '') rec[i.dataset.b] = v; });
      if (Object.keys(rec).length === 1) { await db.del('body', d); toast('Đã xóa chỉ số ngày này'); }
      else { await db.put('body', rec); toast('Đã lưu'); }
      route();
    } else if (b.dataset.act === 'compare') {
      openCompare(photos);
    } else if (b.dataset.pid) {
      openPhoto(photos.find(x => x.id === +b.dataset.pid));
    }
  };
}

function resizeImage(file, max = 1280) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * sc);
      c.height = Math.round(img.naturalHeight * sc);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob(b => (b ? resolve(b) : reject(new Error('toBlob'))), 'image/jpeg', 0.85);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Ảnh lỗi')); };
    img.src = url;
  });
}

function modal(html) {
  const ov = document.createElement('div');
  ov.className = 'modal';
  ov.innerHTML = `<div class="sheet">${html}</div>`;
  document.body.append(ov);
  ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-x]')) ov.remove(); });
  return ov;
}

function openPhoto(ph) {
  const u = URL.createObjectURL(ph.blob);
  const ov = modal(`<div class="sheet-h"><b>${fmtDate(ph.date)} · ${POSE[ph.pose] || ''}</b><button class="icon" data-x>✕</button></div>
    <img src="${u}" class="full-img" alt=""><button class="btn danger ghost full" data-del>Xóa ảnh</button>`);
  ov.querySelector('[data-del]').onclick = async () => {
    if (!confirm('Xóa ảnh này?')) return;
    await db.del('photos', ph.id);
    ov.remove();
    route();
  };
  new MutationObserver((_, o) => { if (!ov.isConnected) { URL.revokeObjectURL(u); o.disconnect(); } }).observe(document.body, {childList: true});
}

function openCompare(photos) {
  const sorted = [...photos].sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  const urls = new Map(sorted.map(p => [p.id, URL.createObjectURL(p.blob)]));
  const opt = sel => sorted.map(p => `<option value="${p.id}" ${p.id === sel ? 'selected' : ''}>${fmtShort(p.date)} · ${POSE[p.pose] || ''}</option>`).join('');
  const a = sorted[0].id, b = sorted[sorted.length - 1].id;
  const ov = modal(`<div class="sheet-h"><b>So sánh</b><button class="icon" data-x>✕</button></div>
    <div class="compare"><div><select data-c="0">${opt(a)}</select><img data-ci="0" src="${urls.get(a)}" alt=""></div>
    <div><select data-c="1">${opt(b)}</select><img data-ci="1" src="${urls.get(b)}" alt=""></div></div>`);
  ov.onchange = e => { const k = e.target.dataset.c; if (k) ov.querySelector(`[data-ci="${k}"]`).src = urls.get(+e.target.value); };
  new MutationObserver((_, o) => { if (!ov.isConnected) { urls.forEach(u => URL.revokeObjectURL(u)); o.disconnect(); } }).observe(document.body, {childList: true});
}

/* ======================================================
   NGỦ & ĂN
   ====================================================== */
const PROTEIN = {thieu: 'Thiếu', vua: 'Tạm được', du: 'Đủ'};

async function renderLife(p) {
  const d = p.get('d') || today();
  const t = today();
  const [sleep, food] = await Promise.all([db.all('sleep'), db.all('food')]);
  sleep.sort(byDate);
  const s = sleep.find(x => x.date === d);
  const last = sleep[sleep.length - 1];
  const f = (await db.get('food', d)) || {};
  const tg = targets(S.profile, (await lastWeight()) || S.profile.weight);
  let q = s?.q || 0, prot = f.protein || '', meals = f.meals || 0;
  const days = Array.from({length: 14}, (_, i) => addDays(t, i - 13));
  const byD = new Map(sleep.map(x => [x.date, x]));
  const s7 = sleep.filter(x => diffDays(t, x.date) < 7 && x.date <= t);

  main.innerHTML = `
  <div class="datebar"><button class="icon" data-act="prev" aria-label="Ngày trước">‹</button>
    <div><b>${fmtDate(d)}</b><small>${d === t ? 'Hôm nay' : ''}</small></div>
    <button class="icon" data-act="next" aria-label="Ngày sau" ${d >= t ? 'disabled' : ''}>›</button></div>

  <div class="card"><h3>Giấc ngủ <small class="muted">đêm trước, dậy sáng ${fmtShort(d)}</small></h3>
    <div class="grid2">
      <label>Đi ngủ lúc<input type="time" data-s="bed" value="${s?.bed ?? last?.bed ?? '23:00'}"></label>
      <label>Thức dậy lúc<input type="time" data-s="wake" value="${s?.wake ?? last?.wake ?? '06:30'}"></label>
    </div>
    <label>Chất lượng giấc ngủ</label>
    <div class="seg">${[1, 2, 3, 4, 5].map(v => `<button data-act="q" data-v="${v}" class="${q === v ? 'on' : ''}">${['', 'Tệ', 'Kém', 'Ổn', 'Tốt', 'Rất tốt'][v]}</button>`).join('')}</div>
    <div class="dur">Thời gian ngủ: <b id="dur"></b></div>
    <button class="btn full" data-act="saves">${s ? 'Cập nhật giấc ngủ' : 'Lưu giấc ngủ'}</button>
  </div>

  <div class="tiles">
    ${tile('Ngủ TB 7 ngày', s7.length ? fmtDur(avg(s7.map(x => sleepDur(x.bed, x.wake)))) : '–', 'nên 7,5–9 tiếng')}
    ${tile('Giờ ngủ / dậy TB', s7.length ? `${minToTime(avg(s7.map(x => bedNorm(x.bed))))} – ${minToTime(avg(s7.map(x => timeToMin(x.wake))))}` : '–', `${s7.length} đêm có dữ liệu`)}
  </div>

  <div class="card"><h3>Thời gian ngủ 14 ngày <small class="muted">(giờ)</small></h3>
    ${barChart({labels: days.map(x => String(toDate(x).getDate())), values: days.map(x => byD.get(x) ? sleepDur(byD.get(x).bed, byD.get(x).wake) / 60 : null), band: [7.5, 9], fmt: v => num(v, 0), colorFn: v => (v >= 7 ? 'var(--acc)' : v >= 6 ? 'var(--warn)' : 'var(--bad)')})}
    <small class="muted">Vùng sáng: 7,5–9 tiếng</small></div>

  <div class="card"><h3>Giờ đi ngủ & thức dậy</h3>
    ${lineChart({series: [
      {points: sleep.filter(x => diffDays(t, x.date) < 30).map(x => [x.date, bedNorm(x.bed) / 60]), color: 'var(--acc2)'},
      {points: sleep.filter(x => diffDays(t, x.date) < 30).map(x => [x.date, timeToMin(x.wake) / 60 + 24]), color: 'var(--warn)'},
    ], fmt: v => minToTime(v * 60)})}
    <small class="muted"><span style="color:var(--acc2)">●</span> Đi ngủ &nbsp; <span style="color:var(--warn)">●</span> Thức dậy</small></div>

  <div class="card"><h3>Ăn uống <small class="muted">tham khảo</small></h3>
    <p class="muted sm">Mục tiêu gợi ý: protein ${tg.proteinLo}–${tg.proteinHi} g/ngày (≈ ${Math.round(tg.proteinLo / 25)}–${Math.round(tg.proteinHi / 25)} phần đạm cỡ lòng bàn tay), khoảng ${num(tg.kcal, 0)} kcal, uống ${num(tg.waterL)} lít nước.</p>
    <label>Protein hôm nay</label>
    <div class="seg">${Object.entries(PROTEIN).map(([k, v]) => `<button data-act="prot" data-v="${k}" class="${prot === k ? 'on' : ''}">${v}</button>`).join('')}</div>
    <label>Số bữa</label>
    <div class="seg">${[2, 3, 4, 5, 6].map(v => `<button data-act="meals" data-v="${v}" class="${meals === v ? 'on' : ''}">${v}</button>`).join('')}</div>
    <div class="grid2"><label>Nước (lít)<input inputmode="decimal" data-fd="water" value="${f.water ?? ''}"></label><span></span></div>
    <label>Ghi chú bữa ăn<textarea data-fd="note" rows="3" placeholder="Sáng: phở bò. Trưa: cơm gà...">${esc(f.note || '')}</textarea></label>
    <button class="btn full" data-act="savef">Lưu ăn uống</button>
  </div>`;

  const durEl = main.querySelector('#dur');
  const upd = () => { const b = main.querySelector('[data-s="bed"]').value, w = main.querySelector('[data-s="wake"]').value; durEl.textContent = b && w ? fmtDur(sleepDur(b, w)) : '–'; };
  upd();
  main.oninput = e => { if (e.target.dataset.s) upd(); };
  main.onclick = async e => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const act = b.dataset.act;
    const seg = () => { b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); };
    if (act === 'prev' || act === 'next') return go(`#/life?d=${addDays(d, act === 'prev' ? -1 : 1)}`);
    if (act === 'q') { q = +b.dataset.v; seg(); }
    if (act === 'prot') { prot = b.dataset.v; seg(); }
    if (act === 'meals') { meals = +b.dataset.v; seg(); }
    if (act === 'saves') {
      const bed = main.querySelector('[data-s="bed"]').value, wake = main.querySelector('[data-s="wake"]').value;
      if (!bed || !wake) return toast('Nhập giờ ngủ và giờ dậy');
      await db.put('sleep', {date: d, bed, wake, q});
      toast('Đã lưu giấc ngủ');
      route();
    }
    if (act === 'savef') {
      const rec = {date: d, protein: prot, meals, water: numIn(main.querySelector('[data-fd="water"]').value), note: main.querySelector('[data-fd="note"]').value.trim()};
      await db.put('food', rec);
      toast('Đã lưu ăn uống');
    }
  };
}

async function lastWeight() {
  const body = (await db.all('body')).filter(b => b.weight).sort(byDate);
  return body.length ? +body[body.length - 1].weight : null;
}

/* ======================================================
   ĐÁNH GIÁ
   ====================================================== */
async function renderReport() {
  const t = today();
  const data = await loadAll();
  const a = analyze({profile: S.profile, plan: S.plan, ...data, today: t});
  const wk = weeklyVolume(data.workouts, t, 8);
  const goal = GOALS[S.profile.goal] || GOALS.recomp;
  const exHist = {};
  for (const w of data.workouts) for (const it of w.items) {
    const best = Math.max(0, ...doneSetsOf(it).map(s => (+s.w > 0 ? +s.w * (1 + (+s.r || 0) / 30) : 0)));
    if (best) (exHist[it.id] ||= []).push([w.date, best]);
  }
  const topEx = Object.entries(exHist).filter(([, v]) => v.length >= 2).sort((x, y) => y[1].length - x[1].length).slice(0, 4);

  main.innerHTML = `
  <div class="card score">
    ${ring(a.total, scoreColor(a.total))}
    <div class="grow"><small class="muted">Đánh giá 7 ngày đến ${fmtDate(t)}</small>
      <h2 style="color:${scoreColor(a.total)}">${scoreLabel(a.total)}</h2>
      <small class="muted">Mục tiêu: ${esc(goal.label)}</small></div>
  </div>

  ${Object.values(a.parts).map(p => `<div class="card part"><div class="part-h"><b>${p.label}</b><span style="color:${scoreColor(p.score)}">${Math.round(p.score)}/100</span></div>
    <i class="pbar"><b style="width:${p.score}%;background:${scoreColor(p.score)}"></b></i><p>${esc(p.text)}</p></div>`).join('')}
  ${Object.keys(a.parts).length < 4 ? `<div class="card muted sm">Một số mục chưa đủ dữ liệu để chấm: ${['Đều đặn', 'Tiến bộ (cần 2+ tuần tập cùng bài)', 'Khối lượng', 'Giấc ngủ (cần 3+ đêm)', 'Cơ thể (cần cân 10+ ngày)', 'Ăn uống (cần 3+ ngày)'].filter((_, i) => !a.parts[['training', 'progress', 'volume', 'sleep', 'body', 'food'][i]]).join(', ')}.</div>` : ''}

  <div class="card"><h3>Khuyến nghị</h3><ul class="recs">${a.recs.map(r => `<li>${esc(r)}</li>`).join('') || '<li>Mọi thứ đang đúng hướng. Giữ nhịp!</li>'}</ul></div>

  <div class="card"><h3>Số set / nhóm cơ (7 ngày)</h3>
    ${hbars(a.volume.map(v => ({label: v.label, value: v.sets, min: v.min, max: v.max, text: `${num(v.sets)}`})))}
    <small class="muted">Vùng sáng: số set khuyến nghị mỗi tuần để tăng cơ. Bài phụ trợ tính 0,5 set.</small></div>

  <div class="card"><h3>Tiến bộ sức mạnh</h3>
    ${a.progress.length ? `<div class="hist">${a.progress.map(x => `<div class="hrow"><span>${esc(x.name)}</span><span>${x.bw ? `${num(x.recent, 0)} rep` : kg(x.recent)}</span><span style="color:${x.pct > 0 ? 'var(--good)' : x.pct < 0 ? 'var(--bad)' : 'var(--muted)'}">${signed(x.pct)}%</span></div>`).join('')}</div>
    <small class="muted">1RM ước tính (công thức Epley), 2 tuần gần nhất so với 2–6 tuần trước.</small>` : '<div class="empty sm">Cần tập cùng một bài trong ít nhất 2 tuần để so sánh.</div>'}
    ${topEx.map(([id, pts]) => `<h4>${esc(S.ex.get(id)?.vi || id)} <small class="muted">1RM ước tính (kg)</small></h4>${lineChart({series: [{points: pts, color: 'var(--acc)'}], height: 130, fmt: v => num(v, 0)})}`).join('')}
  </div>

  <div class="card"><h3>Số buổi tập / tuần</h3>
    ${barChart({labels: wk.map(x => fmtShort(x.week)), values: wk.map(x => x.sessions), fmt: v => num(v, 0), color: 'var(--acc2)'})}</div>

  <div class="card"><h3>Dinh dưỡng tham khảo</h3>
    <div class="hist">
      <div class="hrow"><span>Năng lượng duy trì (TDEE)</span><span>${num(a.targets.tdee, 0)} kcal</span></div>
      <div class="hrow"><span>Gợi ý theo mục tiêu</span><span>${num(a.targets.kcal, 0)} kcal</span></div>
      <div class="hrow"><span>Protein</span><span>${a.targets.proteinLo}–${a.targets.proteinHi} g</span></div>
      <div class="hrow"><span>Nước</span><span>${num(a.targets.waterL)} lít+</span></div>
    </div>
    <small class="muted">Ước tính theo Mifflin-St Jeor, mức vận động 4–5 buổi/tuần. Điều chỉnh theo xu hướng cân nặng thực tế.</small></div>`;
}

/* ======================================================
   CÀI ĐẶT
   ====================================================== */
async function renderSettings() {
  const pr = S.profile, pl = S.plan;
  const persisted = navigator.storage?.persisted ? await navigator.storage.persisted() : false;
  const est = navigator.storage?.estimate ? await navigator.storage.estimate() : null;
  const lastBackup = await db.get('kv', 'lastBackup');
  const tplOpts = sel => `<option value="rest" ${sel === 'rest' ? 'selected' : ''}>Nghỉ</option>` + Object.entries(pl.templates).map(([k, t]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${esc(t.name)}</option>`).join('');
  const order = [1, 2, 3, 4, 5, 6, 0];

  main.innerHTML = `
  <div class="card"><h3>Hồ sơ</h3>
    <div class="grid2">
      <label>Chiều cao (cm)<input inputmode="decimal" data-pf="height" value="${pr.height}"></label>
      <label>Tuổi<input inputmode="numeric" data-pf="age" value="${pr.age}"></label>
      <label>Giới tính<select data-pf="sex"><option value="male" ${pr.sex === 'male' ? 'selected' : ''}>Nam</option><option value="female" ${pr.sex === 'female' ? 'selected' : ''}>Nữ</option></select></label>
      <label>Cân mục tiêu (kg)<input inputmode="decimal" data-pf="goalWeight" value="${pr.goalWeight ?? ''}" placeholder="tùy chọn"></label>
    </div>
    <label>Mục tiêu<select data-pf="goal">${Object.entries(GOALS).map(([k, g]) => `<option value="${k}" ${pr.goal === k ? 'selected' : ''}>${g.label}</option>`).join('')}</select></label>
  </div>

  <div class="card"><h3>Lịch tập trong tuần</h3>
    ${order.map(i => `<label class="wkrow"><span>${WD_LONG[i]}</span><select data-wk="${i}">${tplOpts(pl.week[i])}</select></label>`).join('')}
  </div>

  <div class="card"><h3>Giáo án</h3>
    ${Object.entries(pl.templates).map(([k, t]) => `<details class="tpl" data-k="${k}"><summary>${esc(t.name)} <small class="muted">${t.items.length} bài</small></summary>
      <label>Tên<input data-tn value="${esc(t.name)}"></label>
      ${t.items.map((it, i) => `<div class="tpl-it" data-i="${i}"><span>${esc(S.ex.get(it.id)?.vi || it.id)}</span>
        <input inputmode="numeric" data-ti="sets" value="${it.sets}" aria-label="Số set"><span class="muted">×</span><input data-ti="reps" value="${esc(it.reps)}" aria-label="Khoảng rep">
        <button class="icon sm" data-act="up" aria-label="Lên">↑</button><button class="icon sm" data-act="rm" aria-label="Xóa">✕</button></div>`).join('')}
      <div class="row gap"><button class="btn sm ghost" data-act="addit">+ Thêm bài</button><button class="btn sm danger ghost" data-act="deltpl">Xóa giáo án</button></div>
    </details>`).join('')}
    <button class="btn sm ghost" data-act="newtpl">+ Giáo án mới</button>
  </div>

  <div class="card"><h3>Dữ liệu & sao lưu</h3>
    <p class="muted sm">Mọi dữ liệu chỉ nằm trên điện thoại này. iPhone có thể xóa dữ liệu web nếu lâu không mở, nên hãy sao lưu mỗi tuần (lưu file vào app Tệp hoặc iCloud Drive).</p>
    <p class="sm">Lần sao lưu gần nhất: <b>${lastBackup ? new Date(lastBackup).toLocaleString('vi-VN') : 'chưa có'}</b><br>
    Bộ nhớ: ${est ? `${num(est.usage / 1048576)} MB` : '–'} · Lưu trữ bền vững: ${persisted ? 'đã bật' : 'chưa'}</p>
    <div class="row gap wrap">
      <button class="btn sm" data-act="export">Sao lưu</button>
      <label class="btn sm ghost">Khôi phục<input type="file" accept="application/json,.json" data-act="import" hidden></label>
      <button class="btn sm ghost" data-act="cache">Tải ảnh bài tập để dùng offline</button>
    </div>
    <p class="sm muted" id="cachemsg"></p>
  </div>

  <div class="card"><h3>Vùng nguy hiểm</h3><button class="btn sm danger" data-act="wipe">Xóa toàn bộ dữ liệu</button></div>
  <p class="muted sm center">Gym Tracker v${VERSION} · Ảnh bài tập: free-exercise-db (public domain)</p>`;

  main.oninput = e => {
    const el = e.target;
    if (el.dataset.pf && el.tagName === 'INPUT') { const v = numIn(el.value); if (v !== '' || el.dataset.pf === 'goalWeight') { pr[el.dataset.pf] = v; saveProfile(); } }
    const det = el.closest('details.tpl');
    if (det) {
      const t = pl.templates[det.dataset.k];
      if (el.hasAttribute('data-tn')) { t.name = el.value; det.querySelector('summary').firstChild.textContent = el.value + ' '; }
      if (el.dataset.ti) { const it = t.items[+el.closest('.tpl-it').dataset.i]; it[el.dataset.ti] = el.dataset.ti === 'sets' ? Math.max(1, numIn(el.value) || 1) : el.value; }
      savePlan();
    }
  };
  main.onchange = async e => {
    const el = e.target;
    if (el.dataset.pf && el.tagName === 'SELECT') { pr[el.dataset.pf] = el.value; await saveProfile(); toast('Đã lưu'); }
    if (el.dataset.wk) { pl.week[+el.dataset.wk] = el.value; await savePlan(); toast('Đã lưu lịch'); }
    if (el.dataset.act === 'import' && el.files[0]) importData(el.files[0]);
  };
  main.onclick = async e => {
    const b = e.target.closest('[data-act]');
    if (!b || b.tagName === 'INPUT') return;
    const det = b.closest('details.tpl');
    const t = det && pl.templates[det.dataset.k];
    const reopen = async () => { await savePlan(); const k = det?.dataset.k; await route(); if (k) main.querySelector(`details[data-k="${k}"]`)?.setAttribute('open', ''); };
    switch (b.dataset.act) {
      case 'up': { const i = +b.closest('.tpl-it').dataset.i; if (i > 0) [t.items[i - 1], t.items[i]] = [t.items[i], t.items[i - 1]]; return reopen(); }
      case 'rm': t.items.splice(+b.closest('.tpl-it').dataset.i, 1); return reopen();
      case 'addit': return openPicker(id => { t.items.push({id, sets: 3, reps: '8-12'}); reopen(); });
      case 'deltpl':
        if (!confirm(`Xóa giáo án "${t.name}"? Ngày dùng giáo án này sẽ thành ngày nghỉ.`)) return;
        delete pl.templates[det.dataset.k];
        pl.week = pl.week.map(x => (x === det.dataset.k ? 'rest' : x));
        await savePlan();
        return route();
      case 'newtpl': {
        const k = 't' + Date.now().toString(36);
        pl.templates[k] = {name: 'Giáo án mới', items: []};
        await savePlan();
        await route();
        main.querySelector(`details[data-k="${k}"]`)?.setAttribute('open', '');
        return;
      }
      case 'export': return exportData();
      case 'cache': return cacheImages();
      case 'wipe':
        if (!confirm('Xóa TOÀN BỘ dữ liệu (buổi tập, chỉ số, ảnh, giấc ngủ)? Không thể hoàn tác.')) return;
        if (prompt('Gõ XOA để xác nhận') !== 'XOA') return;
        for (const s of [...DATA_STORES, 'photos', 'kv']) await db.clear(s);
        await init();
        toast('Đã xóa dữ liệu');
        return go('#/dashboard');
    }
  };
}

const blobToDataURL = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });

async function exportData() {
  const out = {app: 'gym-tracker', version: 1, exported: new Date().toISOString(), profile: S.profile, plan: S.plan};
  for (const s of DATA_STORES) out[s] = await db.all(s);
  out.photos = [];
  for (const p of await db.all('photos')) out.photos.push({id: p.id, date: p.date, pose: p.pose, data: await blobToDataURL(p.blob)});
  const name = `gym-backup-${today()}.json`;
  const blob = new Blob([JSON.stringify(out)], {type: 'application/json'});
  const file = new File([blob], name, {type: 'application/json'});
  let ok = false;
  if (navigator.canShare && navigator.canShare({files: [file]})) {
    try { await navigator.share({files: [file], title: name}); ok = true; } catch (err) { if (err.name === 'AbortError') return; }
  }
  if (!ok) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  await db.put('kv', Date.now(), 'lastBackup');
  toast('Đã tạo file sao lưu');
  route();
}

async function importData(file) {
  try {
    const data = JSON.parse(await file.text());
    if (data.app !== 'gym-tracker') throw new Error('File không phải bản sao lưu Gym Tracker');
    if (!confirm(`Khôi phục bản sao lưu ngày ${data.exported?.slice(0, 10)}? Dữ liệu hiện tại sẽ bị thay thế.`)) return;
    for (const s of [...DATA_STORES, 'photos']) await db.clear(s);
    for (const s of DATA_STORES) for (const r of data[s] || []) await db.put(s, r);
    for (const p of data.photos || []) await db.put('photos', {id: p.id, date: p.date, pose: p.pose, blob: await (await fetch(p.data)).blob()});
    if (data.profile) { S.profile = data.profile; await saveProfile(); }
    if (data.plan) { S.plan = data.plan; await savePlan(); }
    toast('Đã khôi phục');
    go('#/dashboard');
  } catch (err) {
    alert('Không khôi phục được: ' + err.message);
  }
}

async function cacheImages() {
  const msg = document.getElementById('cachemsg');
  const urls = EXERCISES.flatMap(e => e.imgs);
  let n = 0, fail = 0;
  for (const u of urls) {
    try { const r = await fetch(u); if (!r.ok) fail++; } catch { fail++; }
    n++;
    msg.textContent = `Đang tải ${n}/${urls.length}...`;
  }
  msg.textContent = fail ? `Xong, ${fail} ảnh lỗi. Thử lại khi có mạng.` : `Đã lưu ${urls.length} ảnh để dùng offline.`;
}

/* ---------- khởi động ---------- */
async function init() {
  S.profile = await db.get('kv', 'profile');
  S.plan = await db.get('kv', 'plan');
  if (!S.profile) {
    S.profile = {...structuredClone(DEFAULT_PROFILE), created: today()};
    await saveProfile();
    await db.put('body', {date: today(), weight: S.profile.weight});
  }
  if (!S.plan) { S.plan = structuredClone(DEFAULT_PLAN); await savePlan(); }
}

window.addEventListener('hashchange', route);
init().then(route);

if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(console.error);
if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
