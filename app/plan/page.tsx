'use client';
import { useEffect, useMemo, useState } from 'react';
import { db } from '@/lib/db/db';
import { ensureSeed } from '@/lib/db/seed';
import type { Exercise, WorkoutSession, WorkoutExercise, SetPlan } from '@/lib/models/types';
import Button from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { logEvent } from '@/lib/analytics';

type Filters = { bodyPart?: string; equipment?: string; typeTag?: string; q?: string };

export default function PlanPage() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [filters, setFilters] = useState<Filters>({});
  const [selected, setSelected] = useState<Exercise[]>([]);
  const [overrides, setOverrides] = useState<Record<string, SetPlan[]>>({});
  const [date, setDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [type, setType] = useState<WorkoutSession['type']>('push');
  const [note, setNote] = useState('');
  const [baseWeight, setBaseWeight] = useState<number>(60);
  const [baseReps, setBaseReps] = useState<number>(8);
  const [numSets, setNumSets] = useState<number>(3);
  const [customName, setCustomName] = useState('');

  useEffect(() => {
    (async () => {
      await ensureSeed();
      const list = await db.exercises.toArray();
      setExercises(list);
    })();
  }, []);

  const filtered = useMemo(() => {
    return exercises.filter(e => {
      if (filters.bodyPart && e.bodyPart !== filters.bodyPart) return false;
      if (filters.equipment && e.equipment !== filters.equipment) return false;
      if (filters.typeTag && e.typeTag !== filters.typeTag) return false;
      if (filters.q && !e.name.toLowerCase().includes(filters.q.toLowerCase())) return false;
      return true;
    });
  }, [exercises, filters]);

  async function addCustom() {
    const name = customName.trim();
    if (!name) return;
    const ex: Exercise = {
      id: `custom-${Date.now()}`,
      name,
      bodyPart: 'other',
      equipment: 'other',
      typeTag: 'other',
      defaultUnit: 'kg'
    };
    await db.exercises.add(ex);
    setExercises(prev => [ex, ...prev]);
    setCustomName('');
  }

  function autoSets(): SetPlan[] {
    return Array.from({ length: numSets }, (_, i) => ({
      setIndex: i + 1,
      weight: baseWeight,
      reps: baseReps
    }));
  }

  function getSetsFor(ex: Exercise): SetPlan[] {
    return overrides[ex.id] ?? autoSets();
  }

  function updateSet(exId: string, idx: number, patch: Partial<SetPlan>) {
    setOverrides(prev => {
      const base = prev[exId] ?? autoSets();
      const next = base.map(s => (s.setIndex === idx ? { ...s, ...patch } : s));
      return { ...prev, [exId]: next };
    });
  }

  async function savePlan() {
    const session: WorkoutSession = {
      id: `s-${Date.now()}`,
      date,
      type,
      note,
      exercises: selected.map((ex, idx) => ({
        exerciseId: ex.id,
        order: idx + 1,
        plannedSets: getSetsFor(ex),
        actualSets: []
      }))
    };
    await db.sessions.add(session);
    logEvent({ name: 'plan_saved', sessionId: session.id });
    alert('Plan saved');
    setSelected([]);
    setOverrides({});
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>New session</CardHeader>
        <CardBody className="space-y-3">
          <div className="flex gap-2">
            <input className="border rounded px-2 py-1" type="date" value={date} onChange={e => setDate(e.target.value)} />
            <select className="border rounded px-2 py-1" value={type} onChange={e => setType(e.target.value as any)}>
              <option value="push">push</option>
              <option value="pull">pull</option>
              <option value="legs">legs</option>
              <option value="upper">upper</option>
              <option value="lower">lower</option>
              <option value="full">full</option>
            </select>
            <input className="border rounded px-2 py-1 flex-1" placeholder="note (optional)" value={note} onChange={e => setNote(e.target.value)} />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <label className="text-sm">Base weight
              <input className="border rounded px-2 py-1 w-full" type="number" value={baseWeight} onChange={e => setBaseWeight(Number(e.target.value))} />
            </label>
            <label className="text-sm">Base reps
              <input className="border rounded px-2 py-1 w-full" type="number" value={baseReps} onChange={e => setBaseReps(Number(e.target.value))} />
            </label>
            <label className="text-sm">Sets
              <input className="border rounded px-2 py-1 w-full" type="number" value={numSets} onChange={e => setNumSets(Number(e.target.value))} />
            </label>
          </div>
          <div>
            <div className="font-semibold mb-2">Selected exercises</div>
            <div className="space-y-3">
              {selected.map(e => (
                <div key={e.id} className="border rounded p-2">
                  <div className="font-medium">{e.name}</div>
                  <table className="w-full text-sm mt-2">
                    <thead>
                      <tr className="text-left">
                        <th className="py-1">Set</th>
                        <th>Weight</th>
                        <th>Reps</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getSetsFor(e).map(s => (
                        <tr key={s.setIndex} className="border-t">
                          <td className="py-1">{s.setIndex}</td>
                          <td>
                            <input className="border rounded px-2 py-1 w-24" type="number" value={s.weight ?? 0}
                                   onChange={ev => updateSet(e.id, s.setIndex, { weight: Number(ev.target.value) })} />
                          </td>
                          <td>
                            <input className="border rounded px-2 py-1 w-20" type="number" value={s.reps}
                                   onChange={ev => updateSet(e.id, s.setIndex, { reps: Number(ev.target.value) })} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          </div>
          <Button onClick={savePlan}>Save plan</Button>
        </CardBody>
      </Card>
      <Card>
        <CardHeader>Exercises</CardHeader>
        <CardBody className="space-y-3">
          <div className="flex gap-2">
            <input className="border rounded px-2 py-1 flex-1" placeholder="Search" value={filters.q || ''} onChange={e => setFilters(f => ({ ...f, q: e.target.value }))} />
            <input className="border rounded px-2 py-1 flex-1" placeholder="Add custom exercise" value={customName} onChange={e => setCustomName(e.target.value)} />
            <Button variant="secondary" onClick={addCustom}>Add</Button>
          </div>
          <div className="flex gap-2">
            <select className="border rounded px-2 py-1" onChange={e => setFilters(f => ({ ...f, bodyPart: e.target.value || undefined }))}>
              <option value="">Body part</option>
              <option>chest</option><option>back</option><option>shoulders</option><option>legs</option><option>arms</option><option>core</option><option>other</option>
            </select>
            <select className="border rounded px-2 py-1" onChange={e => setFilters(f => ({ ...f, equipment: e.target.value || undefined }))}>
              <option value="">Equipment</option>
              <option>barbell</option><option>dumbbell</option><option>machine</option><option>cable</option><option>bodyweight</option><option>band</option><option>other</option>
            </select>
            <select className="border rounded px-2 py-1" onChange={e => setFilters(f => ({ ...f, typeTag: e.target.value || undefined }))}>
              <option value="">Type</option>
              <option>push</option><option>pull</option><option>legs</option><option>upper</option><option>lower</option><option>full</option><option>other</option>
            </select>
          </div>
          <ul className="divide-y">
            {filtered.map(e => (
              <li key={e.id} className="py-2 flex items-center justify-between">
                <span>{e.name}</span>
                <Button variant="secondary" onClick={() => setSelected(s => s.find(x => x.id === e.id) ? s : [...s, e])}>Add</Button>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>
    </div>
  );
}

