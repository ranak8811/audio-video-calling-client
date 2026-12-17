import React from 'react';
import { render, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';
import { apiFetch } from '@/lib/api';

const replaceMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: replaceMock }),
  usePathname: () => '/dashboard',
}));

import ProtectedLayout from '@/app/(protected)/layout';
import { AuthProvider } from '@/context/AuthContext';

describe('Auth & ProtectedLayout', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    replaceMock.mockReset();
  });

  it('redirects unauthenticated users to /login', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ message: 'Invalid refresh token' }), { status: 401 }),
    );

    render(
      <AuthProvider>
        <ProtectedLayout>
          <div>Secret</div>
        </ProtectedLayout>
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith('/login');
    });
  });

  it('retries once with refreshed token when apiFetch receives 401', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify({ message: 'Expired' }), { status: 401 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ users: [] }), { status: 200 }));

    const onRefreshToken = vi.fn().mockResolvedValue('fresh-token');

    const result = await apiFetch<{ users: unknown[] }>('/users', {
      accessToken: 'stale-token',
      onRefreshToken,
    });

    expect(onRefreshToken).toHaveBeenCalledTimes(1);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(result).toEqual({ users: [] });
  });
});
