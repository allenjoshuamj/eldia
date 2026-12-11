import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

export function SurfaceCard({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-lg bg-[var(--surface)] border border-[var(--border)] p-6',
        className,
      )}
      {...props}
    />
  );
}

export function StatusBanner({
  tone = 'info',
  children,
  className,
}: {
  tone?: 'info' | 'error' | 'success';
  children: React.ReactNode;
  className?: string;
}) {
  const toneClasses = {
    info: 'border-[var(--border)] bg-[var(--surface)] text-[var(--foreground-muted)]',
    error: 'border-[var(--danger)]/50 bg-[var(--danger)]/10 text-[var(--foreground)]',
    success: 'border-[var(--success)]/50 bg-[var(--success)]/10 text-[var(--foreground)]',
  }[tone];

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn('rounded-md border px-4 py-3 text-sm', toneClasses, className)}
    >
      {children}
    </div>
  );
}

