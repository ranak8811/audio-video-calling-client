'use client';

import React from 'react';
import { PhoneOff } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { CallType } from '@/types';

interface OutgoingCallModalProps {
  isOpen: boolean;
  recipientName: string;
  callType: CallType;
  onCancel: () => void;
}

export function OutgoingCallModal({
  isOpen,
  recipientName,
  callType,
  onCancel,
}: OutgoingCallModalProps): React.ReactElement | null {
  return (
    <Modal isOpen={isOpen} title="Calling...">
      <div className="space-y-5 text-center">
        <div>
          <p className="text-lg font-semibold text-slate-900">{recipientName}</p>
          <p className="mt-1 text-sm text-slate-500">
            Ringing ({callType === 'VIDEO' ? 'Video' : 'Audio'} call)...
          </p>
        </div>

        <Button variant="danger" onClick={onCancel} className="w-full">
          <PhoneOff className="h-4 w-4" />
          <span>Cancel Call</span>
        </Button>
      </div>
    </Modal>
  );
}
