'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Socket } from 'socket.io-client';
import { useAuth } from '@/context/AuthContext';
import { createSocketClient } from '@/lib/socket';

interface CallContextValue {
  socket: Socket | null;
  isSocketConnected: boolean;
}

const CallContext = createContext<CallContextValue | undefined>(undefined);

export function CallProvider({ children }: { children: React.ReactNode }): React.ReactElement {
  const { accessToken, user } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isSocketConnected, setIsSocketConnected] = useState(false);

  useEffect(() => {
    if (!accessToken || !user) {
      setSocket(null);
      setIsSocketConnected(false);
      return;
    }

    const client = createSocketClient(accessToken);

    const onConnect = (): void => setIsSocketConnected(true);
    const onDisconnect = (): void => setIsSocketConnected(false);

    client.on('connect', onConnect);
    client.on('disconnect', onDisconnect);
    setSocket(client);

    return () => {
      client.off('connect', onConnect);
      client.off('disconnect', onDisconnect);
      client.disconnect();
      setSocket(null);
      setIsSocketConnected(false);
    };
  }, [accessToken, user]);

  return (
    <CallContext.Provider value={{ socket, isSocketConnected }}>
      {children}
    </CallContext.Provider>
  );
}

export function useCall(): CallContextValue {
  const ctx = useContext(CallContext);
  if (!ctx) {
    throw new Error('useCall must be used within a CallProvider');
  }
  return ctx;
}
