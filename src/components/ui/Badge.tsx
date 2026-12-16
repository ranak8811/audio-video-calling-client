import React from 'react';

type BadgeVariant = 'online' | 'offline' | 'info' | 'warning' | 'danger' | 'success';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
}

const badgeStyles: Record<BadgeVariant, string> = {
  online: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  offline: 'bg-slate-100 text-slate-600 border-slate-200',
  info: 'bg-blue-50 text-blue-700 border-blue-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  danger: 'bg-red-50 text-red-700 border-red-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export function Badge({ variant = 'info', children }: BadgeProps): React.ReactElement {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeStyles[variant]}`}
    >
      {(variant === 'online' || variant === 'offline') && (
        <span
          className={`h-2 w-2 rounded-full ${
            variant === 'online' ? 'bg-emerald-500' : 'bg-slate-400'
          }`}
        />
      )}
      {children}
    </span>
  );
}
