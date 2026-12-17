'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Socket } from 'socket.io-client';
import { useAuth } from '@/context/AuthContext';
import { createSocketClient } from '@/lib/socket';
import {
  CallAcceptedPayload,
  CallEndedPayload,
  CallType,
  IncomingCallPayload,
  User,
} from '@/types';

export type ClientCallState = 'IDLE' | 'RINGING' | 'ACCEPTED';

export interface ActiveCallInfo {
  callId: string;
  peerName: string;
  callType: CallType;
  direction: 'OUTGOING' | 'INCOMING';
  channelName: string;
}

interface InitiateAck {
  ok: boolean;
  callId?: string;
  channelName?: string;
  code?: string;
  message?: string;
}

interface ActionAck {
  ok: boolean;
  code?: string;
  message?: string;
}

interface CallContextValue {
  socket: Socket | null;
  isSocketConnected: boolean;
  callState: ClientCallState;
  activeCall: ActiveCallInfo | null;
  statusMessage: string | null;
  clearStatusMessage: () => void;
  initiateCall: (targetUser: User, callType: CallType) => Promise<void>;
  acceptCall: () => Promise<void>;
  rejectCall: () => Promise<void>;
  endCall: () => Promise<void>;
}

const CallContext = createContext<CallContextValue | undefined>(undefined);

export function CallProvider({ children }: { children: React.ReactNode }): React.ReactElement {
  const { accessToken, user } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [callState, setCallState] = useState<ClientCallState>('IDLE');
  const [activeCall, setActiveCall] = useState<ActiveCallInfo | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const clearStatusMessage = useCallback(() => setStatusMessage(null), []);

  useEffect(() => {
    if (!accessToken || !user) {
      setSocket(null);
      setIsSocketConnected(false);
      setCallState('IDLE');
      setActiveCall(null);
      return;
    }

    const client = createSocketClient(accessToken);

    const onConnect = (): void => setIsSocketConnected(true);
    const onDisconnect = (): void => setIsSocketConnected(false);

    const onIncoming = (payload: IncomingCallPayload): void => {
      setStatusMessage(null);
      setActiveCall({
        callId: payload.callId,
        peerName: payload.caller.name,
        callType: payload.callType,
        direction: 'INCOMING',
        channelName: payload.channelName,
      });
      setCallState('RINGING');
    };

    const onAccepted = (payload: CallAcceptedPayload): void => {
      setActiveCall((prev) => {
        if (!prev || prev.callId !== payload.callId) {
          return null;
        }
        return prev;
      });
      setCallState((prevState) => (prevState === 'RINGING' ? 'ACCEPTED' : prevState));
    };

    const onTerminated = (payload: CallEndedPayload): void => {
      setActiveCall((prev) => {
        if (prev && prev.callId === payload.callId) {
          setCallState('IDLE');
          if (payload.status === 'REJECTED') {
            setStatusMessage('Call was declined.');
          } else if (payload.status === 'MISSED') {
            setStatusMessage('Call was missed (no answer).');
          } else {
            setStatusMessage('Call ended.');
          }
          return null;
        }
        return prev;
      });
    };

    client.on('connect', onConnect);
    client.on('disconnect', onDisconnect);
    client.on('call:incoming', onIncoming);
    client.on('call:accepted', onAccepted);
    client.on('call:rejected', onTerminated);
    client.on('call:missed', onTerminated);
    client.on('call:ended', onTerminated);

    setSocket(client);

    return () => {
      client.off('connect', onConnect);
      client.off('disconnect', onDisconnect);
      client.off('call:incoming', onIncoming);
      client.off('call:accepted', onAccepted);
      client.off('call:rejected', onTerminated);
      client.off('call:missed', onTerminated);
      client.off('call:ended', onTerminated);
      client.disconnect();
      setSocket(null);
      setIsSocketConnected(false);
    };
  }, [accessToken, user]);

  const initiateCall = useCallback(
    async (targetUser: User, callType: CallType): Promise<void> => {
      if (!socket || !isSocketConnected) {
        setStatusMessage('Signaling connection is not ready yet.');
        return;
      }

      setStatusMessage(null);
      const ack = (await socket.emitWithAck('call:initiate', {
        receiverId: targetUser.id,
        callType,
      })) as InitiateAck;

      if (!ack.ok || !ack.callId || !ack.channelName) {
        setStatusMessage(ack.message ?? 'Unable to initiate call.');
        return;
      }

      setActiveCall({
        callId: ack.callId,
        peerName: targetUser.name,
        callType,
        direction: 'OUTGOING',
        channelName: ack.channelName,
      });
      setCallState('RINGING');
    },
    [socket, isSocketConnected],
  );

  const acceptCall = useCallback(async (): Promise<void> => {
    if (!socket || !activeCall) return;
    const ack = (await socket.emitWithAck('call:accept', {
      callId: activeCall.callId,
    })) as ActionAck;

    if (!ack.ok) {
      setStatusMessage(ack.message ?? 'Unable to accept call.');
      setCallState('IDLE');
      setActiveCall(null);
      return;
    }
    setCallState('ACCEPTED');
  }, [socket, activeCall]);

  const rejectCall = useCallback(async (): Promise<void> => {
    if (!socket || !activeCall) return;
    await socket.emitWithAck('call:reject', { callId: activeCall.callId });
    setCallState('IDLE');
    setActiveCall(null);
  }, [socket, activeCall]);

  const endCall = useCallback(async (): Promise<void> => {
    if (!socket || !activeCall) return;
    await socket.emitWithAck('call:end', { callId: activeCall.callId });
    setCallState('IDLE');
    setActiveCall(null);
  }, [socket, activeCall]);

  return (
    <CallContext.Provider
      value={{
        socket,
        isSocketConnected,
        callState,
        activeCall,
        statusMessage,
        clearStatusMessage,
        initiateCall,
        acceptCall,
        rejectCall,
        endCall,
      }}
    >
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
