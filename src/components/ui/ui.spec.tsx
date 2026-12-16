import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { Button } from './Button';
import { Badge } from './Badge';

describe('UI Primitives', () => {
  it('renders Button with loading state', () => {
    render(<Button isLoading>Submit</Button>);
    const btn = screen.getByRole('button');
    expect(btn).toBeDisabled();
    expect(btn).toHaveTextContent('Please wait...');
  });

  it('renders online Badge', () => {
    render(<Badge variant="online">Online</Badge>);
    expect(screen.getByText('Online')).toBeInTheDocument();
  });
});
