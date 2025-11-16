'use client';
import { useEffect, useMemo, useState } from 'react';
import { db } from '@/lib/db/db';
import type { WorkoutSession, WorkoutExercise } from '@/lib/models/types';
import Button from '@/components/ui/Button';
import Link from 'next/link';
import { logEvent } from '@/lib/analytics';

export default function LogSession(props: { params: { id: string } }) {
  const id = props.params.id;
  const [session, setSession] = useState<WorkoutSession | null>(null);
  useEffect(() => {
    db.sessions.get(id).then(s => setSession(s || null));
  }, [id]);

  function updateExercise(updated: WorkoutExercise) {
    if (!session) return;
    const next: WorkoutSession = { ...session, exercises: session.exercises.map(e => e.order === updated.order ? updated : e) };
    setSession(next);
    db.sessions.put(next);
  }

  if (!session) return <div>Loading...</div>;
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">{session.date} — {session.type}</h2>
        <Link className="underline" href="/review">Review</Link>
      </div>
      {session.exercises.map(ex => (
        <ExerciseLogger key={ex.order} ex={ex} onChange={updateExercise} />
      ))}
    </div>
  );
}

function ExerciseLogger(props: { ex: WorkoutExercise; onChange: (e: WorkoutExercise) => void }) {
  const { ex } = props;
  const summary = useMemo(() => {
    if (ex.plannedSets.length === 0) return '';
    const w = ex.plannedSets[0].weight ?? 0;
    const r = ex.plannedSets[0].reps;
    const n = ex.plannedSets.length;
    return `${w}kg × ${r} reps × ${n} sets`;
  }, [ex.plannedSets]);

  function setRep(i: number, reps: number) {
    const current = ex.actualSets.find(s => s.setIndex === i);
    const weight = current?.weight ?? ex.plannedSets[i - 1]?.weight ?? 0;
    const next = {
      ...ex,
      actualSets: [
        ...ex.actualSets.filter(s => s.setIndex !== i),
        { setIndex: i, reps, weight: weight === ex.plannedSets[i - 1]?.weight ? undefined : weight }
      ].sort((a, b) => a.setIndex - b.setIndex)
    };
    props.onChange(next);
  }

  function inc(i: number, delta: number) {
    const current = ex.actualSets.find(s => s.setIndex === i);
    setRep(i, Math.max(0, (current?.reps ?? ex.plannedSets[i - 1].reps) + delta));
  }

  function setWeight(i: number, weight: number) {
    const planned = ex.plannedSets[i - 1]?.weight ?? 0;
    const current = ex.actualSets.find(s => s.setIndex === i);
    const reps = current?.reps ?? ex.plannedSets[i - 1].reps;
    const next = {
      ...ex,
      actualSets: [
        ...ex.actualSets.filter(s => s.setIndex !== i),
        { setIndex: i, reps, weight: weight === planned ? undefined : weight }
      ].sort((a, b) => a.setIndex - b.setIndex)
    };
    props.onChange(next);
  }

  const nextIndex = (ex.actualSets.find(s => !s.reps) ? ex.actualSets.find(s => !s.reps)!.setIndex : ex.actualSets.length + 1);

  return (
    <div className="border rounded p-3 space-y-2">
      <div className="font-semibold">{ex.exerciseId}</div>
      <div className="text-sm text-gray-600">Plan: {summary}</div>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left">
            <th className="py-1">Set</th>
            <th>Weight</th>
            <th>Reps</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {ex.plannedSets.map(s => {
            const a = ex.actualSets.find(x => x.setIndex === s.setIndex);
            const weight = a?.weight ?? s.weight ?? 0;
            const reps = a?.reps ?? s.reps;
            return (
              <tr key={s.setIndex} className="border-t">
                <td className="py-1">{s.setIndex}</td>
                <td>
                  <div className="flex items-center gap-2">
                    <input className="border rounded px-2 py-1 w-24" type="number" value={weight} onChange={e => setWeight(s.setIndex, Number(e.target.value))} />
                    <Button variant="secondary" onClick={() => setWeight(s.setIndex, weight + 2.5)}>+2.5</Button>
                    <Button variant="secondary" onClick={() => setWeight(s.setIndex, weight + 5)}>+5</Button>
                  </div>
                </td>
                <td>
                  <div className="flex items-center gap-2">
                    <Button variant="secondary" onClick={() => inc(s.setIndex, -1)}>-1</Button>
                    <input className="border rounded px-2 py-1 w-16" type="number" value={reps} onChange={e => setRep(s.setIndex, Number(e.target.value))} />
                    <Button variant="secondary" onClick={() => inc(s.setIndex, +1)}>+1</Button>
                  </div>
                </td>
                <td>
                  <Button onClick={() => {
                    setRep(s.setIndex, reps);
                    logEvent({ name: 'set_completed', sessionId: (ex as any).sessionId ?? 'unknown', exerciseId: ex.exerciseId, setIndex: s.setIndex });
                  }}>Set complete</Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

