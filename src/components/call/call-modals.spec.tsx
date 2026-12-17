import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';
import { IncomingCallModal } from './IncomingCallModal';
import { OutgoingCallModal } from './OutgoingCallModal';

describe('Call Modals', () => {
  it('renders caller name and triggers Accept/Reject in IncomingCallModal', () => {
    const onAccept = vi.fn();
    const onReject = vi.fn();

    render(
      <IncomingCallModal
        isOpen
        callerName="Alice Rahman"
        callType="VIDEO"
        onAccept={onAccept}
        onReject={onReject}
      />,
    );

    expect(screen.getByText('Alice Rahman')).toBeInTheDocument();
    expect(screen.getByText('Video')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /reject/i }));
    expect(onReject).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /accept/i }));
    expect(onAccept).toHaveBeenCalledTimes(1);
  });

  it('renders recipient name and triggers Cancel in OutgoingCallModal', () => {
    const onCancel = vi.fn();

    render(
      <OutgoingCallModal
        isOpen
        recipientName="Bob Hasan"
        callType="AUDIO"
        onCancel={onCancel}
      />,
    );

    expect(screen.getByText('Bob Hasan')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /cancel call/i }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
