// Sinh js/exercises.js từ free-exercise-db (public domain, https://github.com/yuhonas/free-exercise-db)
// Dùng: node tools/build-exercises.mjs <đường-dẫn-exercises.json>
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = process.argv[2];
if (!src) throw new Error('Thiếu đường dẫn exercises.json');
const data = JSON.parse(fs.readFileSync(src, 'utf8'));
const byId = new Map(data.map(e => [e.id, e]));

// [id, tên tiếng Việt, nhóm, kiểu: reps | bw (thân người) | time (giây)]
const LIST = [
  ['Barbell_Bench_Press_-_Medium_Grip', 'Đẩy ngực ngang tạ đòn', 'chest'],
  ['Barbell_Incline_Bench_Press_-_Medium_Grip', 'Đẩy ngực dốc lên tạ đòn', 'chest'],
  ['Dumbbell_Bench_Press', 'Đẩy ngực ngang tạ đơn', 'chest'],
  ['Incline_Dumbbell_Press', 'Đẩy ngực dốc lên tạ đơn', 'chest'],
  ['Machine_Bench_Press', 'Máy đẩy ngực', 'chest'],
  ['Butterfly', 'Máy ép ngực (Pec deck)', 'chest'],
  ['Cable_Crossover', 'Ép ngực cáp', 'chest'],
  ['Dumbbell_Flyes', 'Bay ngực tạ đơn', 'chest'],
  ['Dips_-_Chest_Version', 'Dips ngực', 'chest', 'bw'],
  ['Pushups', 'Hít đất', 'chest', 'bw'],
  ['Wide-Grip_Lat_Pulldown', 'Kéo xà máy tay rộng', 'back'],
  ['Close-Grip_Front_Lat_Pulldown', 'Kéo xà máy tay hẹp', 'back'],
  ['Pullups', 'Hít xà đơn', 'back', 'bw'],
  ['Seated_Cable_Rows', 'Kéo cáp ngồi', 'back'],
  ['Bent_Over_Barbell_Row', 'Gập người kéo tạ đòn', 'back'],
  ['One-Arm_Dumbbell_Row', 'Kéo tạ đơn một tay', 'back'],
  ['Barbell_Deadlift', 'Deadlift tạ đòn', 'back'],
  ['Face_Pull', 'Face pull (kéo cáp về mặt)', 'shoulders'],
  ['Dumbbell_Shoulder_Press', 'Đẩy vai tạ đơn', 'shoulders'],
  ['Barbell_Shoulder_Press', 'Đẩy vai tạ đòn', 'shoulders'],
  ['Machine_Shoulder_Military_Press', 'Máy đẩy vai', 'shoulders'],
  ['Side_Lateral_Raise', 'Dang tạ sang ngang', 'shoulders'],
  ['Reverse_Flyes', 'Bay ngược (vai sau)', 'shoulders'],
  ['Barbell_Full_Squat', 'Squat tạ đòn', 'legs'],
  ['Goblet_Squat', 'Goblet squat', 'legs'],
  ['Hack_Squat', 'Hack squat', 'legs'],
  ['Leg_Press', 'Máy đạp đùi (Leg press)', 'legs'],
  ['Leg_Extensions', 'Máy đá đùi trước', 'legs'],
  ['Lying_Leg_Curls', 'Máy móc đùi sau (nằm)', 'legs'],
  ['Seated_Leg_Curl', 'Máy móc đùi sau (ngồi)', 'legs'],
  ['Romanian_Deadlift', 'Romanian deadlift', 'legs'],
  ['Dumbbell_Lunges', 'Lunge tạ đơn', 'legs'],
  ['Barbell_Hip_Thrust', 'Hip thrust tạ đòn', 'legs'],
  ['Thigh_Abductor', 'Máy dạng đùi', 'legs'],
  ['Thigh_Adductor', 'Máy khép đùi', 'legs'],
  ['Standing_Calf_Raises', 'Nhón bắp chân đứng', 'legs'],
  ['Seated_Calf_Raise', 'Nhón bắp chân ngồi', 'legs'],
  ['Barbell_Curl', 'Cuốn tạ đòn (tay trước)', 'arms'],
  ['Dumbbell_Bicep_Curl', 'Cuốn tạ đơn (tay trước)', 'arms'],
  ['Hammer_Curls', 'Cuốn búa (Hammer curl)', 'arms'],
  ['Preacher_Curl', 'Cuốn tay trước ghế Preacher', 'arms'],
  ['Triceps_Pushdown', 'Đẩy cáp tay sau', 'arms'],
  ['Triceps_Pushdown_-_Rope_Attachment', 'Đẩy cáp tay sau (dây thừng)', 'arms'],
  ['Lying_Triceps_Press', 'Skull crusher (tay sau nằm)', 'arms'],
  ['Plank', 'Plank', 'core', 'time'],
  ['Crunches', 'Gập bụng', 'core', 'bw'],
  ['Hanging_Leg_Raise', 'Treo người nâng chân', 'core', 'bw'],
  ['Cable_Crunch', 'Gập bụng cáp', 'core'],
];

const out = LIST.map(([id, vi, group, kind = 'reps']) => {
  const e = byId.get(id);
  if (!e) throw new Error('Không có bài: ' + id);
  return {
    id, vi, en: e.name, group, kind,
    equipment: e.equipment || 'other',
    primary: e.primaryMuscles,
    secondary: e.secondaryMuscles,
    imgs: e.images.slice(0, 2).map(p => 'img/ex/' + p),
  };
});

const header = `// File sinh tự động bởi tools/build-exercises.mjs. Dữ liệu và ảnh: free-exercise-db (public domain).\n`;
const consts = `
export const MUSCLE_VI = {
  abdominals: 'Bụng', hamstrings: 'Đùi sau', adductors: 'Đùi trong', abductors: 'Đùi ngoài',
  quadriceps: 'Đùi trước', biceps: 'Tay trước', shoulders: 'Vai', chest: 'Ngực',
  'middle back': 'Lưng giữa', calves: 'Bắp chân', glutes: 'Mông', 'lower back': 'Lưng dưới',
  lats: 'Xô (lưng rộng)', triceps: 'Tay sau', traps: 'Cầu vai', forearms: 'Cẳng tay', neck: 'Cổ',
};
export const GROUP_VI = {chest: 'Ngực', back: 'Lưng', shoulders: 'Vai', legs: 'Chân', arms: 'Tay', core: 'Bụng'};
`;
fs.writeFileSync(path.join(root, 'js/exercises.js'),
  header + consts + '\nexport const EXERCISES = ' + JSON.stringify(out, null, 1) + ';\n');
fs.writeFileSync(path.join(root, 'tools/image-list.txt'), out.flatMap(e => e.imgs).join('\n') + '\n');
console.log('Đã sinh', out.length, 'bài tập');
