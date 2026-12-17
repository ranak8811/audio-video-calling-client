'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';

export default function DashboardPage(): React.ReactElement {
  const { user } = useAuth();

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6">
      <h1 className="text-xl font-semibold text-slate-900">Welcome, {user?.name}</h1>
      <p className="mt-1 text-sm text-slate-600">
        User directory and real-time presence will load here.
      </p>
    </div>
  );
}
