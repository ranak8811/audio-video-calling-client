export type CallType = 'AUDIO' | 'VIDEO';

export type CallStatus =
  | 'INITIATED'
  | 'RINGING'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'ENDED'
  | 'MISSED'
  | 'FAILED';

export type CallDirection = 'CALLER' | 'RECIPIENT';

export interface User {
  id: string;
  name: string;
  email: string;
  isOnline?: boolean;
  createdAt?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

export interface ApiErrorPayload {
  statusCode: number;
  code: string;
  message: string;
  details?: string[];
  timestamp: string;
}

export interface CallHistoryItem {
  id: string;
  peer: {
    id: string;
    name: string;
    email: string;
  };
  callType: CallType;
  status: CallStatus;
  direction: CallDirection;
  startedAt: string;
  acceptedAt: string | null;
  endedAt: string | null;
  duration: number;
}

export interface CallHistoryResponse {
  items: CallHistoryItem[];
  total: number;
  page: number;
  limit: number;
}

export interface AgoraTokenResponse {
  appId: string;
  channelName: string;
  token: string;
  uid: number;
  role: 'publisher' | 'subscriber';
  expiresAt: number;
}

export interface PresenceUpdatePayload {
  userId: string;
  isOnline: boolean;
}

export interface IncomingCallPayload {
  callId: string;
  caller: {
    id: string;
    name: string;
    email: string;
  };
  callType: CallType;
  channelName: string;
  startedAt: string;
}

export interface CallAcceptedPayload {
  callId: string;
  status: 'ACCEPTED';
  acceptedAt: string;
  channelName: string;
}

export interface CallEndedPayload {
  callId: string;
  status: 'ENDED' | 'REJECTED' | 'MISSED';
  endedAt: string;
  duration?: number;
  endedBy?: string;
}

export interface SocketAck<T = Record<string, unknown>> {
  ok: boolean;
  code?: string;
  message?: string;
  data?: T;
}
