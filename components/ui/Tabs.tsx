import type { ReactNode } from 'react';

type Tab = { id: string; label: string };

export function Tabs(props: { tabs: Tab[]; activeId: string; onChange: (id: string) => void }) {
  return (
    <div className="flex gap-2 border-b">
      {props.tabs.map(t => (
        <button
          key={t.id}
          className={`px-3 py-2 text-sm ${props.activeId === t.id ? 'border-b-2 border-primary font-semibold' : 'text-gray-600'}`}
          onClick={() => props.onChange(t.id)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

