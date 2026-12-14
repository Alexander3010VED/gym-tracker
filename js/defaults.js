export const GOALS = {
  recomp: {label: 'Tăng cơ, giảm mỡ (to ra, săn chắc)', rate: [0, 0.35], kcal: 200},
  bulk: {label: 'Tăng cân, tăng cơ nhanh hơn', rate: [0.25, 0.5], kcal: 350},
  cut: {label: 'Giảm mỡ, giữ cơ', rate: [-0.75, -0.25], kcal: -400},
};

export const DEFAULT_PROFILE = {
  height: 179, weight: 77, age: 23, sex: 'male', goal: 'recomp', goalWeight: '', created: null,
};

const t = (id, sets = 3, reps = '8-12') => ({id, sets, reps});

// week: chỉ số theo getDay() — 0 = Chủ nhật, 1 = Thứ 2 ...
export const DEFAULT_PLAN = {
  week: ['rest', 'push', 'pull', 'legs', 'rest', 'upper', 'lower'],
  templates: {
    push: {name: 'Push – Ngực, vai, tay sau', items: [
      t('Barbell_Bench_Press_-_Medium_Grip', 4, '6-10'), t('Incline_Dumbbell_Press'), t('Dumbbell_Shoulder_Press'),
      t('Side_Lateral_Raise', 3, '12-15'), t('Butterfly', 3, '10-15'), t('Triceps_Pushdown_-_Rope_Attachment', 3, '10-15'),
    ]},
    pull: {name: 'Pull – Lưng, vai sau, tay trước', items: [
      t('Wide-Grip_Lat_Pulldown', 4, '8-12'), t('Seated_Cable_Rows'), t('One-Arm_Dumbbell_Row'),
      t('Face_Pull', 3, '12-15'), t('Barbell_Curl'), t('Hammer_Curls', 3, '10-12'),
    ]},
    legs: {name: 'Legs – Chân, bụng', items: [
      t('Barbell_Full_Squat', 4, '6-10'), t('Leg_Press', 3, '10-12'), t('Romanian_Deadlift', 3, '8-10'),
      t('Lying_Leg_Curls', 3, '10-12'), t('Leg_Extensions', 3, '12-15'), t('Standing_Calf_Raises', 4, '10-15'),
      t('Hanging_Leg_Raise', 3, '10-15'),
    ]},
    upper: {name: 'Upper – Thân trên', items: [
      t('Barbell_Incline_Bench_Press_-_Medium_Grip', 3, '6-10'), t('Close-Grip_Front_Lat_Pulldown'),
      t('Machine_Shoulder_Military_Press'), t('Bent_Over_Barbell_Row', 3, '8-10'), t('Cable_Crossover', 3, '12-15'),
      t('Dumbbell_Bicep_Curl', 3, '10-12'), t('Lying_Triceps_Press', 3, '10-12'),
    ]},
    lower: {name: 'Lower – Thân dưới', items: [
      t('Hack_Squat', 3, '8-12'), t('Barbell_Hip_Thrust', 3, '8-12'), t('Seated_Leg_Curl', 3, '10-12'),
      t('Dumbbell_Lunges', 3, '10-12'), t('Seated_Calf_Raise', 4, '12-15'), t('Cable_Crunch', 3, '12-15'),
      t('Plank', 3, '45-60'),
    ]},
  },
};
