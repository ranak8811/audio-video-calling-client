import React from 'react';
import Link from 'next/link';

export default function HomePage(): React.ReactElement {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">
        Audio &amp; Video Calling Platform
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        Real-time 1-to-1 audio and video communication powered by Socket.IO and Agora RTC.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/login"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Sign In
        </Link>
        <Link
          href="/register"
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Create Account
        </Link>
      </div>
    </main>
  );
}
