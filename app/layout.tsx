import './globals.css';
import Link from 'next/link';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'Workout Log',
  description: 'Plan, log, and review your workouts'
};

export default function RootLayout(props: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="border-b">
          <div className="container flex items-center justify-between h-14">
            <Link href="/" className="font-semibold">
              Workout Log
            </Link>
            <nav className="flex gap-4 text-sm">
              <Link href="/plan" className="hover:text-primary">Plan</Link>
              <Link href="/log" className="hover:text-primary">Log</Link>
              <Link href="/review" className="hover:text-primary">Review</Link>
            </nav>
          </div>
        </header>
        <main className="container py-6">{props.children}</main>
      </body>
    </html>
  );
}

