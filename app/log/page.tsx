'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { db } from '@/lib/db/db';
import type { WorkoutSession } from '@/lib/models/types';

export default function LogHome() {
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  useEffect(() => {
    db.sessions.orderBy('date').reverse().toArray().then(setSessions);
  }, []);
  return (
    <div>
      <h2 className="text-xl font-semibold mb-3">Sessions</h2>
      <ul className="space-y-2">
        {sessions.map(s => (
          <li key={s.id}>
            <Link href={`/log/${s.id}`} className="underline">{s.date} — {s.type}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

