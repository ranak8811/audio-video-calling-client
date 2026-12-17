'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { CallHistoryTable } from '@/components/history/CallHistoryTable';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { useAuth } from '@/context/AuthContext';
import { ApiError } from '@/lib/api';
import { CallHistoryItem, CallHistoryResponse } from '@/types';

const PAGE_SIZE = 20;

export default function HistoryPage(): React.ReactElement {
  const { authFetch } = useAuth();
  const [items, setItems] = useState<CallHistoryItem[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await authFetch<CallHistoryResponse>(
        `/calls/history?page=${page}&limit=${PAGE_SIZE}`,
      );
      setItems(data.items);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load call history.');
    } finally {
      setLoading(false);
    }
  }, [authFetch, page]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Call History</h1>
        <p className="text-sm text-slate-600">Review your past audio and video calls.</p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-12">
          <Spinner label="Loading call history..." />
        </div>
      ) : (
        <>
          <CallHistoryTable items={items} />
          {total > PAGE_SIZE && (
            <div className="flex items-center justify-between pt-2">
              <Button
                variant="secondary"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="text-sm text-slate-600">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="secondary"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
