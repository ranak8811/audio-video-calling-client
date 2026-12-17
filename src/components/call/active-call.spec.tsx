import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';
import { MediaControls } from './MediaControls';

const leaveCallMock = vi.fn().mockResolvedValue(undefined);

vi.mock('@/hooks/useAgoraCall', () => ({
  useAgoraCall: () => ({
    connectionStatus: 'CONNECTED',
    isMuted: false,
    isCameraOff: false,
    remoteHasVideo: false,
    remoteJoined: false,
    permissionError:
      'Microphone or camera permission was denied. Please enable access in your browser settings.',
    mediaError: null,
    toggleMic: vi.fn(),
    toggleCamera: vi.fn(),
    leaveCall: leaveCallMock,
  }),
}));

import { ActiveCallView } from './ActiveCallView';

describe('MediaControls & ActiveCallView', () => {
  it('toggles mic and camera buttons with aria-pressed', () => {
    const onToggleMic = vi.fn();
    const onToggleCamera = vi.fn();
    const onEndCall = vi.fn();

    render(
      <MediaControls
        callType="VIDEO"
        isMuted={false}
        isCameraOff={true}
        onToggleMic={onToggleMic}
        onToggleCamera={onToggleCamera}
        onEndCall={onEndCall}
      />,
    );

    const micBtn = screen.getByRole('button', { name: /mute microphone/i });
    const camBtn = screen.getByRole('button', { name: /turn camera on/i });

    expect(micBtn).toHaveAttribute('aria-pressed', 'false');
    expect(camBtn).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(micBtn);
    fireEvent.click(camBtn);

    expect(onToggleMic).toHaveBeenCalledTimes(1);
    expect(onToggleCamera).toHaveBeenCalledTimes(1);
  });

  it('renders permission denied banner and allows ending call', async () => {
    const onEndCall = vi.fn().mockResolvedValue(undefined);

    render(
      <ActiveCallView
        callId="call-1"
        peerName="Alice"
        callType="VIDEO"
        onEndCall={onEndCall}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent(/permission was denied/i);

    fireEvent.click(screen.getByRole('button', { name: /end call/i }));
    expect(leaveCallMock).toHaveBeenCalled();
  });
});
