'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { UserList } from '@/components/dashboard/UserList';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { useAuth } from '@/context/AuthContext';
import { useCall } from '@/context/CallContext';
import { useDebounce } from '@/hooks/useDebounce';
import { ApiError } from '@/lib/api';
import { CallType, PresenceUpdatePayload, User } from '@/types';

export default function DashboardPage(): React.ReactElement {
  const { authFetch } = useAuth();
  const { socket, isSocketConnected } = useCall();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [callNotice, setCallNotice] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const query = debouncedSearch.trim()
        ? `?search=${encodeURIComponent(debouncedSearch.trim())}`
        : '';
      const data = await authFetch<{ users: User[] }>(`/users${query}`);
      setUsers(data.users);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load contacts.');
    } finally {
      setLoading(false);
    }
  }, [authFetch, debouncedSearch]);

  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    if (!socket) return;

    const handlePresence = (payload: PresenceUpdatePayload): void => {
      setUsers((prev) =>
        prev.map((u) => (u.id === payload.userId ? { ...u, isOnline: payload.isOnline } : u)),
      );
    };

    socket.on('presence:update', handlePresence);
    return () => {
      socket.off('presence:update', handlePresence);
    };
  }, [socket]);

  const handleCall = (targetUser: User, callType: CallType): void => {
    setCallNotice(`Call initiation (${callType}) to ${targetUser.name} will connect in STORY-013.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Contacts</h1>
          <p className="text-sm text-slate-600">
            Find an online user to start a 1-to-1 audio or video call.
          </p>
        </div>
        <Badge variant={isSocketConnected ? 'online' : 'offline'}>
          {isSocketConnected ? 'Live Connected' : 'Connecting...'}
        </Badge>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email..."
          aria-label="Search users"
          className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      {callNotice && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm text-blue-800">
          {callNotice}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-12">
          <Spinner label="Loading contacts..." />
        </div>
      ) : (
        <UserList users={users} onCall={handleCall} />
      )}
    </div>
  );
}
