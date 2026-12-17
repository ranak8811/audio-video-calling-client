'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Phone, User as UserIcon } from 'lucide-react';
import { MediaControls } from '@/components/call/MediaControls';
import { useAgoraCall } from '@/hooks/useAgoraCall';
import { CallType } from '@/types';

interface ActiveCallViewProps {
  callId: string;
  peerName: string;
  callType: CallType;
  onEndCall: () => Promise<void>;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function ActiveCallView({
  callId,
  peerName,
  callType,
  onEndCall,
}: ActiveCallViewProps): React.ReactElement {
  const localVideoRef = useRef<HTMLDivElement | null>(null);
  const remoteVideoRef = useRef<HTMLDivElement | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const {
    connectionStatus,
    isMuted,
    isCameraOff,
    remoteHasVideo,
    remoteJoined,
    permissionError,
    mediaError,
    toggleMic,
    toggleCamera,
    leaveCall,
  } = useAgoraCall({
    callId,
    callType,
    localVideoRef,
    remoteVideoRef,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleEnd = async (): Promise<void> => {
    await leaveCall();
    await onEndCall();
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950 text-white">
      <header className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
        <div>
          <h2 className="text-lg font-semibold">{peerName}</h2>
          <p className="text-xs text-slate-400">
            {callType === 'VIDEO' ? 'Video Call' : 'Audio Call'} ·{' '}
            {connectionStatus === 'CONNECTED'
              ? 'Connected'
              : connectionStatus === 'RECONNECTING'
                ? 'Reconnecting...'
                : connectionStatus === 'DISCONNECTED'
                  ? 'Disconnected'
                  : 'Connecting...'}
          </p>
        </div>
        <div className="rounded-full bg-slate-800 px-3 py-1 font-mono text-sm">
          {formatDuration(elapsedSeconds)}
        </div>
      </header>

      {(permissionError || mediaError) && (
        <div
          role="alert"
          className="mx-6 mt-4 flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
          <span>{permissionError ?? mediaError}</span>
        </div>
      )}

      <div className="relative flex flex-1 items-center justify-center overflow-hidden p-4">
        {callType === 'VIDEO' ? (
          <>
            <div ref={remoteVideoRef} className="h-full w-full overflow-hidden rounded-2xl bg-slate-900" />
            {!remoteHasVideo && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-800">
                  <UserIcon className="h-10 w-10 text-slate-400" />
                </div>
                <p className="text-sm text-slate-400">
                  {remoteJoined ? `${peerName}'s camera is off` : `Waiting for ${peerName}...`}
                </p>
              </div>
            )}

            <div className="absolute right-6 bottom-6 h-40 w-28 overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-xl sm:h-36 sm:w-48">
              <div ref={localVideoRef} className="h-full w-full" />
              {isCameraOff && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-900 text-xs text-slate-400">
                  Camera Off
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className="flex h-28 w-28 items-center justify-center rounded-full bg-blue-600/20 ring-4 ring-blue-500/30">
              <Phone className="h-12 w-12 text-blue-400" />
            </div>
            <p className="text-xl font-semibold">{peerName}</p>
            <p className="text-sm text-slate-400">
              {remoteJoined ? 'Audio connected' : 'Connecting audio...'}
            </p>
          </div>
        )}
      </div>

      <footer className="border-t border-slate-800 bg-slate-950/90 px-6 py-5">
        <MediaControls
          callType={callType}
          isMuted={isMuted}
          isCameraOff={isCameraOff}
          onToggleMic={() => void toggleMic()}
          onToggleCamera={() => void toggleCamera()}
          onEndCall={() => void handleEnd()}
        />
      </footer>
    </div>
  );
}
