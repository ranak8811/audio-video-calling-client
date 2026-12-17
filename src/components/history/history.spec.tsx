import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { CallHistoryTable } from './CallHistoryTable';

describe('CallHistoryTable', () => {
  it('renders empty state when history array is empty', () => {
    render(<CallHistoryTable items={[]} />);
    expect(screen.getByText('No calls yet.')).toBeInTheDocument();
  });

  it('formats duration as MM:SS and renders peer, type, status, and direction', () => {
    render(
      <CallHistoryTable
        items={[
          {
            id: 'c1',
            peer: { id: 'u2', name: 'Alice Rahman', email: 'alice@example.com' },
            callType: 'VIDEO',
            status: 'ENDED',
            direction: 'CALLER',
            startedAt: '2026-12-18T00:00:00.000Z',
            acceptedAt: '2026-12-18T00:00:05.000Z',
            endedAt: '2026-12-18T00:01:20.000Z',
            duration: 75,
          },
        ]}
      />,
    );

    expect(screen.getAllByText('Alice Rahman').length).toBeGreaterThan(0);
    expect(screen.getAllByText('01:15').length).toBeGreaterThan(0);
    expect(screen.getAllByText('ENDED').length).toBeGreaterThan(0);
  });
});
