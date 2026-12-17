'use client';

import React from 'react';
import { ArrowDownLeft, ArrowUpRight, Phone, Video } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { CallHistoryItem, CallStatus } from '@/types';

interface CallHistoryTableProps {
  items: CallHistoryItem[];
}

export function formatDurationSeconds(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatDateTime(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString();
}

function statusVariant(status: CallStatus): 'success' | 'danger' | 'warning' | 'info' {
  switch (status) {
    case 'ENDED':
    case 'ACCEPTED':
      return 'success';
    case 'REJECTED':
    case 'FAILED':
      return 'danger';
    case 'MISSED':
      return 'warning';
    default:
      return 'info';
  }
}

export function CallHistoryTable({ items }: CallHistoryTableProps): React.ReactElement {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
        No calls yet.
      </div>
    );
  }

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Participant</th>
              <th className="px-4 py-3">Direction</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Started</th>
              <th className="px-4 py-3">Ended</th>
              <th className="px-4 py-3 text-right">Duration</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50/60">
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-900">{item.peer.name}</p>
                  <p className="text-xs text-slate-500">{item.peer.email}</p>
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 text-slate-700">
                    {item.direction === 'CALLER' ? (
                      <>
                        <ArrowUpRight className="h-3.5 w-3.5 text-blue-600" /> Outgoing
                      </>
                    ) : (
                      <>
                        <ArrowDownLeft className="h-3.5 w-3.5 text-emerald-600" /> Incoming
                      </>
                    )}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 text-slate-700">
                    {item.callType === 'VIDEO' ? (
                      <Video className="h-3.5 w-3.5" />
                    ) : (
                      <Phone className="h-3.5 w-3.5" />
                    )}
                    {item.callType}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={statusVariant(item.status)}>{item.status}</Badge>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">
                  {formatDateTime(item.startedAt)}
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">
                  {formatDateTime(item.endedAt)}
                </td>
                <td className="px-4 py-3 text-right font-mono text-slate-900">
                  {formatDurationSeconds(item.duration)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-medium text-slate-900">{item.peer.name}</p>
                <p className="text-xs text-slate-500">
                  {item.direction === 'CALLER' ? 'Outgoing' : 'Incoming'} · {item.callType}
                </p>
              </div>
              <Badge variant={statusVariant(item.status)}>{item.status}</Badge>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-xs text-slate-600">
              <span>{formatDateTime(item.startedAt)}</span>
              <span className="font-mono font-medium text-slate-900">
                {formatDurationSeconds(item.duration)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
