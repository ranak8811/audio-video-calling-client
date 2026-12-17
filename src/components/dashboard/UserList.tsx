'use client';

import React from 'react';
import { Phone, Video } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CallType, User } from '@/types';

interface UserListProps {
  users: User[];
  onCall: (user: User, callType: CallType) => void;
  isBusy?: boolean;
}

export function UserList({ users, onCall, isBusy = false }: UserListProps): React.ReactElement {
  if (users.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
        No other users found.
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {users.map((u) => {
        const isOnline = Boolean(u.isOnline);
        const disabled = !isOnline || isBusy;

        return (
          <div
            key={u.id}
            className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate font-medium text-slate-900">{u.name}</p>
                <Badge variant={isOnline ? 'online' : 'offline'}>
                  {isOnline ? 'Online' : 'Offline'}
                </Badge>
              </div>
              <p className="mt-0.5 truncate text-xs text-slate-500">{u.email}</p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Button
                variant="secondary"
                disabled={disabled}
                title={isOnline ? 'Start audio call' : 'User is offline'}
                onClick={() => onCall(u, 'AUDIO')}
                aria-label={`Audio call ${u.name}`}
              >
                <Phone className="h-4 w-4" />
                <span>Audio</span>
              </Button>
              <Button
                variant="primary"
                disabled={disabled}
                title={isOnline ? 'Start video call' : 'User is offline'}
                onClick={() => onCall(u, 'VIDEO')}
                aria-label={`Video call ${u.name}`}
              >
                <Video className="h-4 w-4" />
                <span>Video</span>
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
