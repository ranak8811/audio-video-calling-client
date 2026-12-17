'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  IAgoraRTCClient,
  ICameraVideoTrack,
  IMicrophoneAudioTrack,
  IRemoteVideoTrack,
} from 'agora-rtc-sdk-ng';
import { useAuth } from '@/context/AuthContext';
import { AgoraTokenResponse, CallType } from '@/types';

export type AgoraConnectionStatus = 'CONNECTING' | 'CONNECTED' | 'RECONNECTING' | 'DISCONNECTED';

interface UseAgoraCallOptions {
  callId: string;
  callType: CallType;
  localVideoRef: React.RefObject<HTMLDivElement | null>;
  remoteVideoRef: React.RefObject<HTMLDivElement | null>;
}

export function useAgoraCall({
  callId,
  callType,
  localVideoRef,
  remoteVideoRef,
}: UseAgoraCallOptions) {
  const { authFetch } = useAuth();

  const [connectionStatus, setConnectionStatus] = useState<AgoraConnectionStatus>('CONNECTING');
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(callType === 'AUDIO');
  const [remoteHasVideo, setRemoteHasVideo] = useState(false);
  const [remoteJoined, setRemoteJoined] = useState(false);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [mediaError, setMediaError] = useState<string | null>(null);

  const clientRef = useRef<IAgoraRTCClient | null>(null);
  const audioTrackRef = useRef<IMicrophoneAudioTrack | null>(null);
  const videoTrackRef = useRef<ICameraVideoTrack | null>(null);
  const remoteVideoTrackRef = useRef<IRemoteVideoTrack | null>(null);

  const cleanup = useCallback(async () => {
    const audioTrack = audioTrackRef.current;
    const videoTrack = videoTrackRef.current;
    const client = clientRef.current;

    audioTrackRef.current = null;
    videoTrackRef.current = null;
    remoteVideoTrackRef.current = null;
    clientRef.current = null;

    if (audioTrack) {
      audioTrack.stop();
      audioTrack.close();
    }
    if (videoTrack) {
      videoTrack.stop();
      videoTrack.close();
    }
    if (client) {
      client.removeAllListeners();
      try {
        await client.leave();
      } catch {
        // Ignore leave errors during teardown
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const start = async (): Promise<void> => {
      try {
        const creds = await authFetch<AgoraTokenResponse>(`/calls/${callId}/agora-token`, {
          method: 'POST',
        });
        if (cancelled) return;

        const AgoraRTC = (await import('agora-rtc-sdk-ng')).default;
        if (cancelled) return;

        const client = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });
        clientRef.current = client;

        client.on('user-published', async (remoteUser, mediaType) => {
          await client.subscribe(remoteUser, mediaType);
          setRemoteJoined(true);

          if (mediaType === 'audio') {
            remoteUser.audioTrack?.play();
          }
          if (mediaType === 'video' && remoteUser.videoTrack) {
            remoteVideoTrackRef.current = remoteUser.videoTrack;
            setRemoteHasVideo(true);
            if (remoteVideoRef.current) {
              remoteUser.videoTrack.play(remoteVideoRef.current);
            }
          }
        });

        client.on('user-unpublished', (_remoteUser, mediaType) => {
          if (mediaType === 'video') {
            remoteVideoTrackRef.current = null;
            setRemoteHasVideo(false);
          }
        });

        client.on('user-left', () => {
          remoteVideoTrackRef.current = null;
          setRemoteHasVideo(false);
          setRemoteJoined(false);
        });

        client.on('connection-state-change', (curState) => {
          if (curState === 'CONNECTED') setConnectionStatus('CONNECTED');
          else if (curState === 'RECONNECTING') setConnectionStatus('RECONNECTING');
          else if (curState === 'DISCONNECTED') setConnectionStatus('DISCONNECTED');
          else setConnectionStatus('CONNECTING');
        });

        await client.join(creds.appId, creds.channelName, creds.token, creds.uid);
        if (cancelled) {
          await cleanup();
          return;
        }

        setConnectionStatus('CONNECTED');

        try {
          const audioTrack = await AgoraRTC.createMicrophoneAudioTrack();
          if (cancelled) {
            audioTrack.stop();
            audioTrack.close();
            return;
          }
          audioTrackRef.current = audioTrack;

          const tracksToPublish: Array<IMicrophoneAudioTrack | ICameraVideoTrack> = [audioTrack];

          if (callType === 'VIDEO') {
            const videoTrack = await AgoraRTC.createCameraVideoTrack();
            if (cancelled) {
              videoTrack.stop();
              videoTrack.close();
              return;
            }
            videoTrackRef.current = videoTrack;
            if (localVideoRef.current) {
              videoTrack.play(localVideoRef.current);
            }
            tracksToPublish.push(videoTrack);
          }

          await client.publish(tracksToPublish);
        } catch (mediaErr: unknown) {
          const errObj = mediaErr as { name?: string; code?: string; message?: string };
          if (
            errObj?.name === 'NotAllowedError' ||
            errObj?.code === 'PERMISSION_DENIED'
          ) {
            setPermissionError(
              'Microphone or camera permission was denied. Please enable access in your browser settings.',
            );
          } else {
            setMediaError(errObj?.message ?? 'Failed to access microphone or camera.');
          }
        }
      } catch (err: unknown) {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : 'Unable to connect to Agora media.';
          setMediaError(msg);
          setConnectionStatus('DISCONNECTED');
        }
      }
    };

    void start();

    return () => {
      cancelled = true;
      void cleanup();
    };
  }, [callId, callType, authFetch, cleanup, localVideoRef, remoteVideoRef]);

  const toggleMic = useCallback(async () => {
    const track = audioTrackRef.current;
    if (!track) return;
    const nextMuted = !isMuted;
    await track.setEnabled(!nextMuted);
    setIsMuted(nextMuted);
  }, [isMuted]);

  const toggleCamera = useCallback(async () => {
    const track = videoTrackRef.current;
    if (!track) return;
    const nextOff = !isCameraOff;
    await track.setEnabled(!nextOff);
    setIsCameraOff(nextOff);
  }, [isCameraOff]);

  return {
    connectionStatus,
    isMuted,
    isCameraOff,
    remoteHasVideo,
    remoteJoined,
    permissionError,
    mediaError,
    toggleMic,
    toggleCamera,
    leaveCall: cleanup,
  };
}
