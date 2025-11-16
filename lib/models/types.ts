export type Unit = 'kg' | 'bodyweight';

export type Exercise = {
  id: string;
  name: string;
  bodyPart: 'chest' | 'back' | 'shoulders' | 'legs' | 'arms' | 'core' | 'other';
  equipment: 'barbell' | 'dumbbell' | 'machine' | 'cable' | 'bodyweight' | 'band' | 'other';
  typeTag: 'push' | 'pull' | 'legs' | 'upper' | 'lower' | 'full' | 'other';
  defaultUnit: Unit;
};

export type SetPlan = {
  setIndex: number;
  weight: number | null;
  reps: number;
};

export type SetRecord = {
  setIndex: number;
  weight?: number | null;
  reps: number;
  rpe?: number;
  note?: string;
};

export type WorkoutExercise = {
  exerciseId: string;
  order: number;
  plannedSets: SetPlan[];
  actualSets: SetRecord[];
};

export type WorkoutSession = {
  id: string;
  date: string;
  type: 'push' | 'pull' | 'legs' | 'upper' | 'lower' | 'full' | 'other';
  note?: string;
  exercises: WorkoutExercise[];
};

export function computeVolume(ex: WorkoutExercise): number {
  return ex.actualSets.reduce((sum, s) => {
    const w = s.weight ?? ex.plannedSets[s.setIndex - 1]?.weight ?? 0;
    return sum + (w || 0) * s.reps;
  }, 0);
}

export function adherencePercent(ex: WorkoutExercise): number {
  const planned = ex.plannedSets.reduce((sum, s) => sum + (s.weight || 0) * s.reps, 0);
  const actual = computeVolume(ex);
  if (planned === 0) return 100;
  return Math.round((actual / planned) * 100);
}

export function detectPR(history: WorkoutExercise[], current: WorkoutExercise) {
  const maxWeight = (we: WorkoutExercise) =>
    Math.max(...we.actualSets.map(s => s.weight ?? we.plannedSets[s.setIndex - 1]?.weight ?? 0, 0));
  const maxReps = (we: WorkoutExercise) => Math.max(...we.actualSets.map(s => s.reps), 0);
  const pastMaxW = Math.max(...history.map(maxWeight), 0);
  const pastMaxR = Math.max(...history.map(maxReps), 0);
  return {
    weightPR: maxWeight(current) > pastMaxW,
    repsPR: maxReps(current) > pastMaxR
  };
}

