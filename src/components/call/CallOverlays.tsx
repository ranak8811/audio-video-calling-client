'use client';

import React from 'react';
import { X } from 'lucide-react';
import { ActiveCallView } from '@/components/call/ActiveCallView';
import { IncomingCallModal } from '@/components/call/IncomingCallModal';
import { OutgoingCallModal } from '@/components/call/OutgoingCallModal';
import { useCall } from '@/context/CallContext';

export function CallOverlays(): React.ReactElement {
  const {
    callState,
    activeCall,
    statusMessage,
    clearStatusMessage,
    acceptCall,
    rejectCall,
    endCall,
  } = useCall();

  return (
    <>
      {statusMessage && (
        <div
          role="status"
          className="mb-4 flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 shadow-xs"
        >
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={clearStatusMessage}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {activeCall && callState === 'RINGING' && activeCall.direction === 'INCOMING' && (
        <IncomingCallModal
          isOpen
          callerName={activeCall.peerName}
          callType={activeCall.callType}
          onAccept={() => void acceptCall()}
          onReject={() => void rejectCall()}
        />
      )}

      {activeCall && callState === 'RINGING' && activeCall.direction === 'OUTGOING' && (
        <OutgoingCallModal
          isOpen
          recipientName={activeCall.peerName}
          callType={activeCall.callType}
          onCancel={() => void endCall()}
        />
      )}

      {activeCall && callState === 'ACCEPTED' && (
        <ActiveCallView
          callId={activeCall.callId}
          peerName={activeCall.peerName}
          callType={activeCall.callType}
          onEndCall={endCall}
        />
      )}
    </>
  );
}
