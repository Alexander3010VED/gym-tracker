// File sinh tự động bởi tools/build-exercises.mjs. Dữ liệu và ảnh: free-exercise-db (public domain).

export const MUSCLE_VI = {
  abdominals: 'Bụng', hamstrings: 'Đùi sau', adductors: 'Đùi trong', abductors: 'Đùi ngoài',
  quadriceps: 'Đùi trước', biceps: 'Tay trước', shoulders: 'Vai', chest: 'Ngực',
  'middle back': 'Lưng giữa', calves: 'Bắp chân', glutes: 'Mông', 'lower back': 'Lưng dưới',
  lats: 'Xô (lưng rộng)', triceps: 'Tay sau', traps: 'Cầu vai', forearms: 'Cẳng tay', neck: 'Cổ',
};
export const GROUP_VI = {chest: 'Ngực', back: 'Lưng', shoulders: 'Vai', legs: 'Chân', arms: 'Tay', core: 'Bụng'};

export const EXERCISES = [
 {
  "id": "Barbell_Bench_Press_-_Medium_Grip",
  "vi": "Đẩy ngực ngang tạ đòn",
  "en": "Barbell Bench Press - Medium Grip",
  "group": "chest",
  "kind": "reps",
  "equipment": "barbell",
  "primary": [
   "chest"
  ],
  "secondary": [
   "shoulders",
   "triceps"
  ],
  "imgs": [
   "img/ex/Barbell_Bench_Press_-_Medium_Grip/0.jpg",
   "img/ex/Barbell_Bench_Press_-_Medium_Grip/1.jpg"
  ]
 },
 {
  "id": "Barbell_Incline_Bench_Press_-_Medium_Grip",
  "vi": "Đẩy ngực dốc lên tạ đòn",
  "en": "Barbell Incline Bench Press - Medium Grip",
  "group": "chest",
  "kind": "reps",
  "equipment": "barbell",
  "primary": [
   "chest"
  ],
  "secondary": [
   "shoulders",
   "triceps"
  ],
  "imgs": [
   "img/ex/Barbell_Incline_Bench_Press_-_Medium_Grip/0.jpg",
   "img/ex/Barbell_Incline_Bench_Press_-_Medium_Grip/1.jpg"
  ]
 },
 {
  "id": "Dumbbell_Bench_Press",
  "vi": "Đẩy ngực ngang tạ đơn",
  "en": "Dumbbell Bench Press",
  "group": "chest",
  "kind": "reps",
  "equipment": "dumbbell",
  "primary": [
   "chest"
  ],
  "secondary": [
   "shoulders",
   "triceps"
  ],
  "imgs": [
   "img/ex/Dumbbell_Bench_Press/0.jpg",
   "img/ex/Dumbbell_Bench_Press/1.jpg"
  ]
 },
 {
  "id": "Incline_Dumbbell_Press",
  "vi": "Đẩy ngực dốc lên tạ đơn",
  "en": "Incline Dumbbell Press",
  "group": "chest",
  "kind": "reps",
  "equipment": "dumbbell",
  "primary": [
   "chest"
  ],
  "secondary": [
   "shoulders",
   "triceps"
  ],
  "imgs": [
   "img/ex/Incline_Dumbbell_Press/0.jpg",
   "img/ex/Incline_Dumbbell_Press/1.jpg"
  ]
 },
 {
  "id": "Machine_Bench_Press",
  "vi": "Máy đẩy ngực",
  "en": "Machine Bench Press",
  "group": "chest",
  "kind": "reps",
  "equipment": "machine",
  "primary": [
   "chest"
  ],
  "secondary": [
   "shoulders",
   "triceps"
  ],
  "imgs": [
   "img/ex/Machine_Bench_Press/0.jpg",
   "img/ex/Machine_Bench_Press/1.jpg"
  ]
 },
 {
  "id": "Butterfly",
  "vi": "Máy ép ngực (Pec deck)",
  "en": "Butterfly",
  "group": "chest",
  "kind": "reps",
  "equipment": "machine",
  "primary": [
   "chest"
  ],
  "secondary": [],
  "imgs": [
   "img/ex/Butterfly/0.jpg",
   "img/ex/Butterfly/1.jpg"
  ]
 },
 {
  "id": "Cable_Crossover",
  "vi": "Ép ngực cáp",
  "en": "Cable Crossover",
  "group": "chest",
  "kind": "reps",
  "equipment": "cable",
  "primary": [
   "chest"
  ],
  "secondary": [
   "shoulders"
  ],
  "imgs": [
   "img/ex/Cable_Crossover/0.jpg",
   "img/ex/Cable_Crossover/1.jpg"
  ]
 },
 {
  "id": "Dumbbell_Flyes",
  "vi": "Bay ngực tạ đơn",
  "en": "Dumbbell Flyes",
  "group": "chest",
  "kind": "reps",
  "equipment": "dumbbell",
  "primary": [
   "chest"
  ],
  "secondary": [],
  "imgs": [
   "img/ex/Dumbbell_Flyes/0.jpg",
   "img/ex/Dumbbell_Flyes/1.jpg"
  ]
 },
 {
  "id": "Dips_-_Chest_Version",
  "vi": "Dips ngực",
  "en": "Dips - Chest Version",
  "group": "chest",
  "kind": "bw",
  "equipment": "other",
  "primary": [
   "chest"
  ],
  "secondary": [
   "shoulders",
   "triceps"
  ],
  "imgs": [
   "img/ex/Dips_-_Chest_Version/0.jpg",
   "img/ex/Dips_-_Chest_Version/1.jpg"
  ]
 },
 {
  "id": "Pushups",
  "vi": "Hít đất",
  "en": "Pushups",
  "group": "chest",
  "kind": "bw",
  "equipment": "body only",
  "primary": [
   "chest"
  ],
  "secondary": [
   "shoulders",
   "triceps"
  ],
  "imgs": [
   "img/ex/Pushups/0.jpg",
   "img/ex/Pushups/1.jpg"
  ]
 },
 {
  "id": "Wide-Grip_Lat_Pulldown",
  "vi": "Kéo xà máy tay rộng",
  "en": "Wide-Grip Lat Pulldown",
  "group": "back",
  "kind": "reps",
  "equipment": "cable",
  "primary": [
   "lats"
  ],
  "secondary": [
   "biceps",
   "middle back",
   "shoulders"
  ],
  "imgs": [
   "img/ex/Wide-Grip_Lat_Pulldown/0.jpg",
   "img/ex/Wide-Grip_Lat_Pulldown/1.jpg"
  ]
 },
 {
  "id": "Close-Grip_Front_Lat_Pulldown",
  "vi": "Kéo xà máy tay hẹp",
  "en": "Close-Grip Front Lat Pulldown",
  "group": "back",
  "kind": "reps",
  "equipment": "cable",
  "primary": [
   "lats"
  ],
  "secondary": [
   "biceps",
   "middle back",
   "shoulders"
  ],
  "imgs": [
   "img/ex/Close-Grip_Front_Lat_Pulldown/0.jpg",
   "img/ex/Close-Grip_Front_Lat_Pulldown/1.jpg"
  ]
 },
 {
  "id": "Pullups",
  "vi": "Hít xà đơn",
  "en": "Pullups",
  "group": "back",
  "kind": "bw",
  "equipment": "body only",
  "primary": [
   "lats"
  ],
  "secondary": [
   "biceps",
   "middle back"
  ],
  "imgs": [
   "img/ex/Pullups/0.jpg",
   "img/ex/Pullups/1.jpg"
  ]
 },
 {
  "id": "Seated_Cable_Rows",
  "vi": "Kéo cáp ngồi",
  "en": "Seated Cable Rows",
  "group": "back",
  "kind": "reps",
  "equipment": "cable",
  "primary": [
   "middle back"
  ],
  "secondary": [
   "biceps",
   "lats",
   "shoulders"
  ],
  "imgs": [
   "img/ex/Seated_Cable_Rows/0.jpg",
   "img/ex/Seated_Cable_Rows/1.jpg"
  ]
 },
 {
  "id": "Bent_Over_Barbell_Row",
  "vi": "Gập người kéo tạ đòn",
  "en": "Bent Over Barbell Row",
  "group": "back",
  "kind": "reps",
  "equipment": "barbell",
  "primary": [
   "middle back"
  ],
  "secondary": [
   "biceps",
   "lats",
   "shoulders"
  ],
  "imgs": [
   "img/ex/Bent_Over_Barbell_Row/0.jpg",
   "img/ex/Bent_Over_Barbell_Row/1.jpg"
  ]
 },
 {
  "id": "One-Arm_Dumbbell_Row",
  "vi": "Kéo tạ đơn một tay",
  "en": "One-Arm Dumbbell Row",
  "group": "back",
  "kind": "reps",
  "equipment": "dumbbell",
  "primary": [
   "middle back"
  ],
  "secondary": [
   "biceps",
   "lats",
   "shoulders"
  ],
  "imgs": [
   "img/ex/One-Arm_Dumbbell_Row/0.jpg",
   "img/ex/One-Arm_Dumbbell_Row/1.jpg"
  ]
 },
 {
  "id": "Barbell_Deadlift",
  "vi": "Deadlift tạ đòn",
  "en": "Barbell Deadlift",
  "group": "back",
  "kind": "reps",
  "equipment": "barbell",
  "primary": [
   "lower back"
  ],
  "secondary": [
   "calves",
   "forearms",
   "glutes",
   "hamstrings",
   "lats",
   "middle back",
   "quadriceps",
   "traps"
  ],
  "imgs": [
   "img/ex/Barbell_Deadlift/0.jpg",
   "img/ex/Barbell_Deadlift/1.jpg"
  ]
 },
 {
  "id": "Face_Pull",
  "vi": "Face pull (kéo cáp về mặt)",
  "en": "Face Pull",
  "group": "shoulders",
  "kind": "reps",
  "equipment": "cable",
  "primary": [
   "shoulders"
  ],
  "secondary": [
   "middle back"
  ],
  "imgs": [
   "img/ex/Face_Pull/0.jpg",
   "img/ex/Face_Pull/1.jpg"
  ]
 },
 {
  "id": "Dumbbell_Shoulder_Press",
  "vi": "Đẩy vai tạ đơn",
  "en": "Dumbbell Shoulder Press",
  "group": "shoulders",
  "kind": "reps",
  "equipment": "dumbbell",
  "primary": [
   "shoulders"
  ],
  "secondary": [
   "triceps"
  ],
  "imgs": [
   "img/ex/Dumbbell_Shoulder_Press/0.jpg",
   "img/ex/Dumbbell_Shoulder_Press/1.jpg"
  ]
 },
 {
  "id": "Barbell_Shoulder_Press",
  "vi": "Đẩy vai tạ đòn",
  "en": "Barbell Shoulder Press",
  "group": "shoulders",
  "kind": "reps",
  "equipment": "barbell",
  "primary": [
   "shoulders"
  ],
  "secondary": [
   "chest",
   "triceps"
  ],
  "imgs": [
   "img/ex/Barbell_Shoulder_Press/0.jpg",
   "img/ex/Barbell_Shoulder_Press/1.jpg"
  ]
 },
 {
  "id": "Machine_Shoulder_Military_Press",
  "vi": "Máy đẩy vai",
  "en": "Machine Shoulder (Military) Press",
  "group": "shoulders",
  "kind": "reps",
  "equipment": "machine",
  "primary": [
   "shoulders"
  ],
  "secondary": [
   "triceps"
  ],
  "imgs": [
   "img/ex/Machine_Shoulder_Military_Press/0.jpg",
   "img/ex/Machine_Shoulder_Military_Press/1.jpg"
  ]
 },
 {
  "id": "Side_Lateral_Raise",
  "vi": "Dang tạ sang ngang",
  "en": "Side Lateral Raise",
  "group": "shoulders",
  "kind": "reps",
  "equipment": "dumbbell",
  "primary": [
   "shoulders"
  ],
  "secondary": [],
  "imgs": [
   "img/ex/Side_Lateral_Raise/0.jpg",
   "img/ex/Side_Lateral_Raise/1.jpg"
  ]
 },
 {
  "id": "Reverse_Flyes",
  "vi": "Bay ngược (vai sau)",
  "en": "Reverse Flyes",
  "group": "shoulders",
  "kind": "reps",
  "equipment": "dumbbell",
  "primary": [
   "shoulders"
  ],
  "secondary": [],
  "imgs": [
   "img/ex/Reverse_Flyes/0.jpg",
   "img/ex/Reverse_Flyes/1.jpg"
  ]
 },
 {
  "id": "Barbell_Full_Squat",
  "vi": "Squat tạ đòn",
  "en": "Barbell Full Squat",
  "group": "legs",
  "kind": "reps",
  "equipment": "barbell",
  "primary": [
   "quadriceps"
  ],
  "secondary": [
   "calves",
   "glutes",
   "hamstrings",
   "lower back"
  ],
  "imgs": [
   "img/ex/Barbell_Full_Squat/0.jpg",
   "img/ex/Barbell_Full_Squat/1.jpg"
  ]
 },
 {
  "id": "Goblet_Squat",
  "vi": "Goblet squat",
  "en": "Goblet Squat",
  "group": "legs",
  "kind": "reps",
  "equipment": "kettlebells",
  "primary": [
   "quadriceps"
  ],
  "secondary": [
   "calves",
   "glutes",
   "hamstrings",
   "shoulders"
  ],
  "imgs": [
   "img/ex/Goblet_Squat/0.jpg",
   "img/ex/Goblet_Squat/1.jpg"
  ]
 },
 {
  "id": "Hack_Squat",
  "vi": "Hack squat",
  "en": "Hack Squat",
  "group": "legs",
  "kind": "reps",
  "equipment": "machine",
  "primary": [
   "quadriceps"
  ],
  "secondary": [
   "calves",
   "glutes",
   "hamstrings"
  ],
  "imgs": [
   "img/ex/Hack_Squat/0.jpg",
   "img/ex/Hack_Squat/1.jpg"
  ]
 },
 {
  "id": "Leg_Press",
  "vi": "Máy đạp đùi (Leg press)",
  "en": "Leg Press",
  "group": "legs",
  "kind": "reps",
  "equipment": "machine",
  "primary": [
   "quadriceps"
  ],
  "secondary": [
   "calves",
   "glutes",
   "hamstrings"
  ],
  "imgs": [
   "img/ex/Leg_Press/0.jpg",
   "img/ex/Leg_Press/1.jpg"
  ]
 },
 {
  "id": "Leg_Extensions",
  "vi": "Máy đá đùi trước",
  "en": "Leg Extensions",
  "group": "legs",
  "kind": "reps",
  "equipment": "machine",
  "primary": [
   "quadriceps"
  ],
  "secondary": [],
  "imgs": [
   "img/ex/Leg_Extensions/0.jpg",
   "img/ex/Leg_Extensions/1.jpg"
  ]
 },
 {
  "id": "Lying_Leg_Curls",
  "vi": "Máy móc đùi sau (nằm)",
  "en": "Lying Leg Curls",
  "group": "legs",
  "kind": "reps",
  "equipment": "machine",
  "primary": [
   "hamstrings"
  ],
  "secondary": [],
  "imgs": [
   "img/ex/Lying_Leg_Curls/0.jpg",
   "img/ex/Lying_Leg_Curls/1.jpg"
  ]
 },
 {
  "id": "Seated_Leg_Curl",
  "vi": "Máy móc đùi sau (ngồi)",
  "en": "Seated Leg Curl",
  "group": "legs",
  "kind": "reps",
  "equipment": "machine",
  "primary": [
   "hamstrings"
  ],
  "secondary": [],
  "imgs": [
   "img/ex/Seated_Leg_Curl/0.jpg",
   "img/ex/Seated_Leg_Curl/1.jpg"
  ]
 },
 {
  "id": "Romanian_Deadlift",
  "vi": "Romanian deadlift",
  "en": "Romanian Deadlift",
  "group": "legs",
  "kind": "reps",
  "equipment": "barbell",
  "primary": [
   "hamstrings"
  ],
  "secondary": [
   "calves",
   "glutes",
   "lower back"
  ],
  "imgs": [
   "img/ex/Romanian_Deadlift/0.jpg",
   "img/ex/Romanian_Deadlift/1.jpg"
  ]
 },
 {
  "id": "Dumbbell_Lunges",
  "vi": "Lunge tạ đơn",
  "en": "Dumbbell Lunges",
  "group": "legs",
  "kind": "reps",
  "equipment": "dumbbell",
  "primary": [
   "quadriceps"
  ],
  "secondary": [
   "calves",
   "glutes",
   "hamstrings"
  ],
  "imgs": [
   "img/ex/Dumbbell_Lunges/0.jpg",
   "img/ex/Dumbbell_Lunges/1.jpg"
  ]
 },
 {
  "id": "Barbell_Hip_Thrust",
  "vi": "Hip thrust tạ đòn",
  "en": "Barbell Hip Thrust",
  "group": "legs",
  "kind": "reps",
  "equipment": "barbell",
  "primary": [
   "glutes"
  ],
  "secondary": [
   "calves",
   "hamstrings"
  ],
  "imgs": [
   "img/ex/Barbell_Hip_Thrust/0.jpg",
   "img/ex/Barbell_Hip_Thrust/1.jpg"
  ]
 },
 {
  "id": "Thigh_Abductor",
  "vi": "Máy dạng đùi",
  "en": "Thigh Abductor",
  "group": "legs",
  "kind": "reps",
  "equipment": "machine",
  "primary": [
   "abductors"
  ],
  "secondary": [
   "glutes"
  ],
  "imgs": [
   "img/ex/Thigh_Abductor/0.jpg",
   "img/ex/Thigh_Abductor/1.jpg"
  ]
 },
 {
  "id": "Thigh_Adductor",
  "vi": "Máy khép đùi",
  "en": "Thigh Adductor",
  "group": "legs",
  "kind": "reps",
  "equipment": "machine",
  "primary": [
   "adductors"
  ],
  "secondary": [
   "glutes",
   "hamstrings"
  ],
  "imgs": [
   "img/ex/Thigh_Adductor/0.jpg",
   "img/ex/Thigh_Adductor/1.jpg"
  ]
 },
 {
  "id": "Standing_Calf_Raises",
  "vi": "Nhón bắp chân đứng",
  "en": "Standing Calf Raises",
  "group": "legs",
  "kind": "reps",
  "equipment": "machine",
  "primary": [
   "calves"
  ],
  "secondary": [],
  "imgs": [
   "img/ex/Standing_Calf_Raises/0.jpg",
   "img/ex/Standing_Calf_Raises/1.jpg"
  ]
 },
 {
  "id": "Seated_Calf_Raise",
  "vi": "Nhón bắp chân ngồi",
  "en": "Seated Calf Raise",
  "group": "legs",
  "kind": "reps",
  "equipment": "machine",
  "primary": [
   "calves"
  ],
  "secondary": [],
  "imgs": [
   "img/ex/Seated_Calf_Raise/0.jpg",
   "img/ex/Seated_Calf_Raise/1.jpg"
  ]
 },
 {
  "id": "Barbell_Curl",
  "vi": "Cuốn tạ đòn (tay trước)",
  "en": "Barbell Curl",
  "group": "arms",
  "kind": "reps",
  "equipment": "barbell",
  "primary": [
   "biceps"
  ],
  "secondary": [
   "forearms"
  ],
  "imgs": [
   "img/ex/Barbell_Curl/0.jpg",
   "img/ex/Barbell_Curl/1.jpg"
  ]
 },
 {
  "id": "Dumbbell_Bicep_Curl",
  "vi": "Cuốn tạ đơn (tay trước)",
  "en": "Dumbbell Bicep Curl",
  "group": "arms",
  "kind": "reps",
  "equipment": "dumbbell",
  "primary": [
   "biceps"
  ],
  "secondary": [
   "forearms"
  ],
  "imgs": [
   "img/ex/Dumbbell_Bicep_Curl/0.jpg",
   "img/ex/Dumbbell_Bicep_Curl/1.jpg"
  ]
 },
 {
  "id": "Hammer_Curls",
  "vi": "Cuốn búa (Hammer curl)",
  "en": "Hammer Curls",
  "group": "arms",
  "kind": "reps",
  "equipment": "dumbbell",
  "primary": [
   "biceps"
  ],
  "secondary": [],
  "imgs": [
   "img/ex/Hammer_Curls/0.jpg",
   "img/ex/Hammer_Curls/1.jpg"
  ]
 },
 {
  "id": "Preacher_Curl",
  "vi": "Cuốn tay trước ghế Preacher",
  "en": "Preacher Curl",
  "group": "arms",
  "kind": "reps",
  "equipment": "barbell",
  "primary": [
   "biceps"
  ],
  "secondary": [],
  "imgs": [
   "img/ex/Preacher_Curl/0.jpg",
   "img/ex/Preacher_Curl/1.jpg"
  ]
 },
 {
  "id": "Triceps_Pushdown",
  "vi": "Đẩy cáp tay sau",
  "en": "Triceps Pushdown",
  "group": "arms",
  "kind": "reps",
  "equipment": "cable",
  "primary": [
   "triceps"
  ],
  "secondary": [],
  "imgs": [
   "img/ex/Triceps_Pushdown/0.jpg",
   "img/ex/Triceps_Pushdown/1.jpg"
  ]
 },
 {
  "id": "Triceps_Pushdown_-_Rope_Attachment",
  "vi": "Đẩy cáp tay sau (dây thừng)",
  "en": "Triceps Pushdown - Rope Attachment",
  "group": "arms",
  "kind": "reps",
  "equipment": "cable",
  "primary": [
   "triceps"
  ],
  "secondary": [],
  "imgs": [
   "img/ex/Triceps_Pushdown_-_Rope_Attachment/0.jpg",
   "img/ex/Triceps_Pushdown_-_Rope_Attachment/1.jpg"
  ]
 },
 {
  "id": "Lying_Triceps_Press",
  "vi": "Skull crusher (tay sau nằm)",
  "en": "Lying Triceps Press",
  "group": "arms",
  "kind": "reps",
  "equipment": "e-z curl bar",
  "primary": [
   "triceps"
  ],
  "secondary": [],
  "imgs": [
   "img/ex/Lying_Triceps_Press/0.jpg",
   "img/ex/Lying_Triceps_Press/1.jpg"
  ]
 },
 {
  "id": "Plank",
  "vi": "Plank",
  "en": "Plank",
  "group": "core",
  "kind": "time",
  "equipment": "body only",
  "primary": [
   "abdominals"
  ],
  "secondary": [],
  "imgs": [
   "img/ex/Plank/0.jpg",
   "img/ex/Plank/1.jpg"
  ]
 },
 {
  "id": "Crunches",
  "vi": "Gập bụng",
  "en": "Crunches",
  "group": "core",
  "kind": "bw",
  "equipment": "body only",
  "primary": [
   "abdominals"
  ],
  "secondary": [],
  "imgs": [
   "img/ex/Crunches/0.jpg",
   "img/ex/Crunches/1.jpg"
  ]
 },
 {
  "id": "Hanging_Leg_Raise",
  "vi": "Treo người nâng chân",
  "en": "Hanging Leg Raise",
  "group": "core",
  "kind": "bw",
  "equipment": "body only",
  "primary": [
   "abdominals"
  ],
  "secondary": [],
  "imgs": [
   "img/ex/Hanging_Leg_Raise/0.jpg",
   "img/ex/Hanging_Leg_Raise/1.jpg"
  ]
 },
 {
  "id": "Cable_Crunch",
  "vi": "Gập bụng cáp",
  "en": "Cable Crunch",
  "group": "core",
  "kind": "reps",
  "equipment": "cable",
  "primary": [
   "abdominals"
  ],
  "secondary": [],
  "imgs": [
   "img/ex/Cable_Crunch/0.jpg",
   "img/ex/Cable_Crunch/1.jpg"
  ]
 }
];
