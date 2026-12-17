'use client';

import React from 'react';
import { Phone, PhoneOff, Video } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { CallType } from '@/types';

interface IncomingCallModalProps {
  isOpen: boolean;
  callerName: string;
  callType: CallType;
  onAccept: () => void;
  onReject: () => void;
}

export function IncomingCallModal({
  isOpen,
  callerName,
  callType,
  onAccept,
  onReject,
}: IncomingCallModalProps): React.ReactElement | null {
  return (
    <Modal isOpen={isOpen} title="Incoming Call">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-base font-semibold text-slate-900">{callerName}</p>
            <p className="text-sm text-slate-500">is calling you...</p>
          </div>
          <Badge variant="info">
            {callType === 'VIDEO' ? (
              <span className="inline-flex items-center gap-1">
                <Video className="h-3.5 w-3.5" /> Video
              </span>
            ) : (
              <span className="inline-flex items-center gap-1">
                <Phone className="h-3.5 w-3.5" /> Audio
              </span>
            )}
          </Badge>
        </div>

        <div className="flex gap-3">
          <Button variant="danger" onClick={onReject} className="flex-1">
            <PhoneOff className="h-4 w-4" />
            <span>Reject</span>
          </Button>
          <Button variant="success" onClick={onAccept} className="flex-1">
            <Phone className="h-4 w-4" />
            <span>Accept</span>
          </Button>
        </div>
      </div>
    </Modal>
  );
}
