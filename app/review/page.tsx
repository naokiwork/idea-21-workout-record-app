'use client';
import { useEffect, useMemo, useState } from 'react';
import { db } from '@/lib/db/db';
import type { WorkoutSession } from '@/lib/models/types';
import { computeVolume, adherencePercent, detectPR } from '@/lib/models/types';
import { logEvent } from '@/lib/analytics';

export default function ReviewPage() {
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  useEffect(() => {
    db.sessions.orderBy('date').reverse().toArray().then(setSessions);
    logEvent({ name: 'review_opened' });
  }, []);

  const totals = useMemo(() => {
    const vol = sessions.reduce((sum, s) => sum + s.exercises.reduce((eSum, e) => eSum + computeVolume(e), 0), 0);
    return { volume: vol };
  }, [sessions]);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Review</h2>
      <div>Total volume: <span className="font-semibold">{Math.round(totals.volume)}</span></div>
      <div className="space-y-3">
        {sessions.map(s => (
          <div key={s.id} className="border rounded p-3">
            <div className="font-semibold">{s.date} — {s.type}</div>
            <ul className="list-disc pl-5">
              {s.exercises.map(e => (
                <SessionExerciseItem key={e.order} exerciseId={e.exerciseId} allSessions={sessions} />
              ))}
            </ul>
            <div className="mt-2">
              <ExportButtons sessions={sessions} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SessionExerciseItem(props: { exerciseId: string; allSessions: WorkoutSession[] }) {
  const history = props.allSessions
    .flatMap(s => s.exercises.filter(e => e.exerciseId === props.exerciseId));
  const current = history[0];
  const prior = history.slice(1);
  const pr = current ? detectPR(prior, current) : { weightPR: false, repsPR: false };
  const vol = current ? Math.round(computeVolume(current)) : 0;
  const adh = current ? adherencePercent(current) : 0;
  return (
    <li>
      {props.exerciseId}: volume {vol}, adherence {adh}% {pr.weightPR || pr.repsPR ? '🏆 PR' : ''}
    </li>
  );
}

function ExportButtons(props: { sessions: WorkoutSession[] }) {
  function download(filename: string, content: string, type = 'text/plain') {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
  function toCSV() {
    const rows = [['id','date','type','exerciseId','setIndex','weight','reps']];
    props.sessions.forEach(s => {
      s.exercises.forEach(e => {
        e.actualSets.forEach(a => {
          const plannedW = e.plannedSets[a.setIndex - 1]?.weight ?? 0;
          const w = a.weight ?? plannedW ?? 0;
          rows.push([s.id, s.date, s.type, e.exerciseId, String(a.setIndex), String(w), String(a.reps)]);
        });
      });
    });
    return rows.map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
  }
  return (
    <div className="flex gap-2">
      <button className="border rounded px-3 py-1" onClick={() => download('sessions.json', JSON.stringify(props.sessions, null, 2), 'application/json')}>Export JSON</button>
      <button className="border rounded px-3 py-1" onClick={() => download('sessions.csv', toCSV(), 'text/csv')}>Export CSV</button>
    </div>
  );
}

