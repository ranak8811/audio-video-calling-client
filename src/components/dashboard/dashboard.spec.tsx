import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';
import { UserList } from './UserList';

describe('UserList & Presence UI', () => {
  it('disables call buttons when user is offline', () => {
    render(
      <UserList
        users={[{ id: 'u1', name: 'Bob', email: 'bob@example.com', isOnline: false }]}
        onCall={vi.fn()}
      />,
    );

    expect(screen.getByText('Offline')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Audio call Bob' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Video call Bob' })).toBeDisabled();
  });

  it('enables call buttons and renders Online badge when user is online', () => {
    render(
      <UserList
        users={[{ id: 'u1', name: 'Alice', email: 'alice@example.com', isOnline: true }]}
        onCall={vi.fn()}
      />,
    );

    expect(screen.getByText('Online')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Audio call Alice' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Video call Alice' })).toBeEnabled();
  });
});
