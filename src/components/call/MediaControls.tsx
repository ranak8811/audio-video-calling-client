'use client';

import React from 'react';
import { Mic, MicOff, PhoneOff, Video, VideoOff } from 'lucide-react';
import { CallType } from '@/types';

interface MediaControlsProps {
  callType: CallType;
  isMuted: boolean;
  isCameraOff: boolean;
  onToggleMic: () => void;
  onToggleCamera: () => void;
  onEndCall: () => void;
}

export function MediaControls({
  callType,
  isMuted,
  isCameraOff,
  onToggleMic,
  onToggleCamera,
  onEndCall,
}: MediaControlsProps): React.ReactElement {
  return (
    <div className="flex items-center justify-center gap-4">
      <button
        type="button"
        onClick={onToggleMic}
        aria-pressed={isMuted}
        aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
        className={`flex h-12 w-12 items-center justify-center rounded-full transition-colors ${
          isMuted ? 'bg-red-500/90 text-white hover:bg-red-600' : 'bg-slate-800 text-white hover:bg-slate-700'
        }`}
      >
        {isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
      </button>

      {callType === 'VIDEO' && (
        <button
          type="button"
          onClick={onToggleCamera}
          aria-pressed={isCameraOff}
          aria-label={isCameraOff ? 'Turn camera on' : 'Turn camera off'}
          className={`flex h-12 w-12 items-center justify-center rounded-full transition-colors ${
            isCameraOff
              ? 'bg-red-500/90 text-white hover:bg-red-600'
              : 'bg-slate-800 text-white hover:bg-slate-700'
          }`}
        >
          {isCameraOff ? <VideoOff className="h-5 w-5" /> : <Video className="h-5 w-5" />}
        </button>
      )}

      <button
        type="button"
        onClick={onEndCall}
        aria-label="End call"
        className="flex h-12 items-center gap-2 rounded-full bg-red-600 px-6 font-medium text-white transition-colors hover:bg-red-700"
      >
        <PhoneOff className="h-5 w-5" />
        <span>End Call</span>
      </button>
    </div>
  );
}
