# Audio-Video Calling Platform — Client

A production-ready real-time 1-to-1 audio and video calling web application built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Socket.IO Client**, and **Agora RTC Web SDK (`agora-rtc-sdk-ng`)**.

- **Live Deployment (Vercel):** [https://audio-video-calling-client.vercel.app](https://audio-video-calling-client.vercel.app)
- **Backend Repository:** [audio-video-calling-server](https://github.com/ranak8811/audio-video-calling-server)

---

## Features

- **Authentication & Persistent Sessions**
  - Register, sign in, and log out securely.
  - Access JWT stored strictly in React memory (`AuthContext`), paired with automatic silent session restoration (`POST /api/auth/refresh` via `httpOnly` cookie) and single-flight 401 retry in `apiFetch`.
  - Protected routes (`/dashboard`, `/history`) automatically redirect unauthenticated users to `/login`.
- **Contact Discovery & Live Presence**
  - Debounced user search (`GET /api/users?search=`) by name or email.
  - Real-time `Online` / `Offline` badges synchronized via Socket.IO `presence:update`.
  - Call buttons automatically disabled for offline users or while already in a call.
- **Real-Time Call Signaling**
  - Global `IncomingCallModal` (Accept / Reject) and `OutgoingCallModal` (Ringing / Cancel) synchronized across tabs.
  - Full handling for `call:accepted`, `call:rejected`, `call:missed` (30s timeout), and `call:ended`.
- **1-to-1 Audio & Video Calling (Agora RTC)**
  - Dynamic client-side loading of `agora-rtc-sdk-ng` (`mode: 'rtc', codec: 'vp8'`) using short-lived tokens fetched from the backend (`POST /api/calls/:id/agora-token`).
  - Local picture-in-picture video preview, remote participant video, audio-only call mode, microphone mute/unmute, camera on/off, live `MM:SS` duration timer, connection status indicator, and graceful `NotAllowedError` permission-denied recovery.
- **Personal Call History**
  - Responsive desktop table and mobile cards on `/history` showing participant, direction (`Outgoing`/`Incoming`), call type (`AUDIO`/`VIDEO`), status, local timestamps, `MM:SS` duration, and pagination.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router), React 19, TypeScript (strict) |
| Styling & Icons | Tailwind CSS v4, `lucide-react` |
| Signaling | `socket.io-client` |
| Real-Time Media | `agora-rtc-sdk-ng` |
| Testing | Vitest, React Testing Library, `jsdom` |
| Package Manager | `pnpm` |
| Deployment | Vercel |

---

## Project Structure

```
src/
├── app/
│   ├── layout.tsx                      # Root layout with AuthProvider
│   ├── page.tsx                        # Redirects to /dashboard or /login
│   ├── (auth)/
│   │   ├── login/page.tsx              # Sign-in page
│   │   └── register/page.tsx           # Registration page
│   └── (protected)/
│       ├── layout.tsx                  # Auth guard, navbar, CallProvider & CallOverlays
│       ├── dashboard/page.tsx          # Contacts search & live presence
│       └── history/page.tsx            # Paginated call history
├── components/
│   ├── ui/                             # Button, Input, Badge, Modal, Spinner
│   ├── dashboard/                      # UserList
│   ├── call/                           # IncomingCallModal, OutgoingCallModal, ActiveCallView, MediaControls, CallOverlays
│   └── history/                        # CallHistoryTable
├── context/
│   ├── AuthContext.tsx                 # In-memory JWT, silent refresh, authFetch
│   └── CallContext.tsx                 # Socket.IO lifecycle & call state machine
├── hooks/
│   ├── useAgoraCall.ts                 # Agora RTC client, tracks, controls & cleanup
│   └── useDebounce.ts                  # 300ms input debounce
├── lib/
│   ├── api.ts                          # Fetch wrapper with 401 refresh retry
│   └── socket.ts                       # Socket.IO client factory
└── types/
    └── index.ts                        # Shared API & WebSocket TypeScript interfaces
```

---

## Getting Started

### Prerequisites

- Node.js `>= 20 LTS`
- `pnpm` (`>= 9`)
- Running instance of `audio-video-calling-server`
- Agora App ID (from [Agora Console](https://console.agora.io/))

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:4000
NEXT_PUBLIC_AGORA_APP_ID="your-agora-app-id"
```

> **Security Note:** Never place `AGORA_APP_CERTIFICATE` in the client environment. Only `NEXT_PUBLIC_AGORA_APP_ID` is exposed to the browser; all Agora tokens are minted server-side.

### 3. Run Locally

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Available Scripts

| Script | Description |
|---|---|
| `pnpm dev` | Start Next.js development server |
| `pnpm build` | Build production bundle and run type-checking + lint |
| `pnpm start` | Start production Next.js server |
| `pnpm lint` | Run Next.js ESLint checks |
| `pnpm test` | Run Vitest unit & component tests |

---

## Deployment (Vercel)

Configured via `vercel.json`:

- **Install Command:** `pnpm install --frozen-lockfile`
- **Build Command:** `pnpm build`
- **Environment Variables on Vercel:**
  - `NEXT_PUBLIC_API_URL` (`https://<your-render-service>.onrender.com/api`)
  - `NEXT_PUBLIC_SOCKET_URL` (`https://<your-render-service>.onrender.com`)
  - `NEXT_PUBLIC_AGORA_APP_ID`
