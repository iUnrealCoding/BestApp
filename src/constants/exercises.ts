import type { Exercise, Equipment } from '../types';

export const EXERCISE_LIBRARY: Exercise[] = [
  { id: 'goblet-squat', name: 'Goblet Squat', muscleGroups: ['quads', 'glutes', 'core'], equipment: ['dumbbells'], difficulty: 'beginner', instructions: ['Hold a dumbbell at chest height.', 'Stand with feet shoulder-width apart.', 'Sit back into a squat, keeping chest up.', 'Drive through heels to stand.'] },
  { id: 'barbell-back-squat', name: 'Barbell Back Squat', muscleGroups: ['quads', 'glutes', 'core'], equipment: ['barbell', 'full_gym'], difficulty: 'intermediate', instructions: ['Bar on upper back.', 'Brace core, sit back and down.', 'Depth to parallel or below.', 'Drive up through mid-foot.'] },
  { id: 'romanian-deadlift', name: 'Romanian Deadlift', muscleGroups: ['hamstrings', 'glutes', 'back'], equipment: ['dumbbells', 'barbell'], difficulty: 'intermediate', instructions: ['Hinge at hips with soft knees.', 'Lower weight along legs.', 'Feel stretch in hamstrings.', 'Drive hips forward to stand.'] },
  { id: 'hip-thrust', name: 'Hip Thrust', muscleGroups: ['glutes', 'hamstrings'], equipment: ['barbell', 'dumbbells', 'full_gym'], difficulty: 'beginner', instructions: ['Upper back on bench.', 'Bar or weight over hips.', 'Drive hips up until body is straight.', 'Squeeze glutes at top.'] },
  { id: 'walking-lunge', name: 'Walking Lunge', muscleGroups: ['quads', 'glutes'], equipment: ['none', 'dumbbells'], difficulty: 'beginner', instructions: ['Step forward into a lunge.', 'Both knees ~90 degrees.', 'Push off front foot to next step.', 'Keep torso upright.'] },
  { id: 'calf-raise', name: 'Calf Raise', muscleGroups: ['calves'], equipment: ['none', 'dumbbells', 'machines'], difficulty: 'beginner', instructions: ['Rise onto toes.', 'Pause at top.', 'Lower with control.'] },
  { id: 'push-up', name: 'Push-up', muscleGroups: ['chest', 'triceps', 'shoulders'], equipment: ['none'], difficulty: 'beginner', instructions: ['Hands under shoulders.', 'Body in straight line.', 'Lower chest toward floor.', 'Press back up.'] },
  { id: 'bench-press', name: 'Bench Press', muscleGroups: ['chest', 'triceps', 'shoulders'], equipment: ['barbell', 'full_gym'], difficulty: 'intermediate', instructions: ['Lie on bench, feet flat.', 'Unrack bar over chest.', 'Lower to mid-chest.', 'Press up to lockout.'] },
  { id: 'overhead-press', name: 'Overhead Press', muscleGroups: ['shoulders', 'triceps', 'core'], equipment: ['barbell', 'dumbbells'], difficulty: 'intermediate', instructions: ['Bar at shoulder height.', 'Brace core.', 'Press overhead until locked.', 'Lower with control.'] },
  { id: 'dumbbell-shoulder-press', name: 'Dumbbell Shoulder Press', muscleGroups: ['shoulders', 'triceps'], equipment: ['dumbbells'], difficulty: 'beginner', instructions: ['Dumbbells at shoulders.', 'Press up without leaning back.', 'Lower slowly.'] },
  { id: 'dumbbell-row', name: 'Dumbbell Row', muscleGroups: ['back', 'biceps'], equipment: ['dumbbells'], difficulty: 'beginner', instructions: ['Hinge, hand on bench.', 'Pull dumbbell to hip.', 'Squeeze shoulder blade.', 'Lower with control.'] },
  { id: 'barbell-row', name: 'Barbell Row', muscleGroups: ['back', 'biceps'], equipment: ['barbell'], difficulty: 'intermediate', instructions: ['Hinge, soft knees.', 'Pull bar to lower chest/upper abs.', 'Elbows close to body.', 'Control the descent.'] },
  { id: 'lat-pulldown', name: 'Lat Pulldown', muscleGroups: ['back', 'biceps'], equipment: ['machines', 'full_gym'], difficulty: 'beginner', instructions: ['Grip bar wide.', 'Pull to upper chest.', 'Squeeze lats.', 'Control the return.'] },
  { id: 'pull-up', name: 'Pull-up', muscleGroups: ['back', 'biceps'], equipment: ['none', 'full_gym'], difficulty: 'advanced', instructions: ['Hang from bar.', 'Pull chin over bar.', 'Lower with control.', 'Use assistance band if needed.'] },
  { id: 'bicep-curl', name: 'Bicep Curl', muscleGroups: ['biceps'], equipment: ['dumbbells', 'barbell'], difficulty: 'beginner', instructions: ['Elbows pinned to sides.', 'Curl without swinging.', 'Squeeze at top.', 'Lower slowly.'] },
  { id: 'tricep-extension', name: 'Tricep Extension', muscleGroups: ['triceps'], equipment: ['dumbbells', 'bands'], difficulty: 'beginner', instructions: ['Elbow high and still.', 'Extend forearm.', 'Squeeze triceps.', 'Control the return.'] },
  { id: 'plank', name: 'Plank', muscleGroups: ['core'], equipment: ['none'], difficulty: 'beginner', instructions: ['Forearms and toes on floor.', 'Body in straight line.', 'Brace core, breathe.', 'Hold for time.'] },
  { id: 'dead-bug', name: 'Dead Bug', muscleGroups: ['core'], equipment: ['none'], difficulty: 'beginner', instructions: ['On back, arms up, knees bent.', 'Extend opposite arm and leg.', 'Keep lower back pressed down.', 'Alternate sides.'] },
  { id: 'glute-bridge', name: 'Glute Bridge', muscleGroups: ['glutes', 'hamstrings'], equipment: ['none'], difficulty: 'beginner', instructions: ['On back, knees bent.', 'Drive hips up.', 'Squeeze glutes.', 'Lower with control.'] },
  { id: 'bird-dog', name: 'Bird Dog', muscleGroups: ['core', 'back'], equipment: ['none'], difficulty: 'beginner', instructions: ['On all fours.', 'Extend opposite arm and leg.', 'Keep hips level.', 'Hold briefly, then switch.'] },
];

export function getExercisesByMuscle(muscle: string): Exercise[] {
  return EXERCISE_LIBRARY.filter((e) => e.muscleGroups.includes(muscle));
}

export function getExercisesByEquipment(equipment: Equipment[]): Exercise[] {
  return EXERCISE_LIBRARY.filter((e) =>
    e.equipment.some((eq) => equipment.includes(eq) || eq === 'none')
  );
}

export function searchExercises(query: string): Exercise[] {
  const q = query.toLowerCase();
  return EXERCISE_LIBRARY.filter(
    (e) => e.name.toLowerCase().includes(q) || e.muscleGroups.some((m) => m.includes(q))
  );
}
