import { db } from './db';
import type { Exercise } from '../models/types';

const seedExercises: Exercise[] = [
  { id: 'bb-bench', name: 'Barbell Bench Press', bodyPart: 'chest', equipment: 'barbell', typeTag: 'push', defaultUnit: 'kg' },
  { id: 'bb-squat', name: 'Back Squat', bodyPart: 'legs', equipment: 'barbell', typeTag: 'legs', defaultUnit: 'kg' },
  { id: 'bb-deadlift', name: 'Deadlift', bodyPart: 'legs', equipment: 'barbell', typeTag: 'lower', defaultUnit: 'kg' },
  { id: 'db-row', name: 'Dumbbell Row', bodyPart: 'back', equipment: 'dumbbell', typeTag: 'pull', defaultUnit: 'kg' },
  { id: 'ohp', name: 'Overhead Press', bodyPart: 'shoulders', equipment: 'barbell', typeTag: 'push', defaultUnit: 'kg' }
];

export async function ensureSeed() {
  const count = await db.exercises.count();
  if (count === 0) {
    await db.exercises.bulkAdd(seedExercises);
  }
}

