import Dexie, { Table } from 'dexie';
import type { Exercise, WorkoutSession } from '../models/types';

export class WorkoutDB extends Dexie {
  exercises!: Table<Exercise, string>;
  sessions!: Table<WorkoutSession, string>;

  constructor() {
    super('workout-log');
    this.version(1).stores({
      exercises: 'id, name, bodyPart, equipment, typeTag',
      sessions: 'id, date, type'
    });
  }
}

export const db = new WorkoutDB();

