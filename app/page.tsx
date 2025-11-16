import Link from 'next/link';

export default function Page() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">One workspace. Zero busywork.</h1>
      <p className="text-gray-700">
        Plan your workout, log differences fast, and review progress.
      </p>
      <div className="flex gap-3">
        <Link href="/plan" className="bg-primary text-white px-4 py-2 rounded">Get started</Link>
        <Link href="/review" className="px-4 py-2 border rounded">View progress</Link>
      </div>
    </div>
  );
}

