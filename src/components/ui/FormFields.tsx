import type { InputHTMLAttributes, LabelHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

export function Label({
  className,
  ...props
}: LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn(
        'block text-xs font-medium uppercase tracking-wider text-[var(--foreground-muted)] mb-1.5',
        className,
      )}
      {...props}
    />
  );
}

export function Input({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'w-full rounded-md bg-[var(--background)] border border-[var(--border)] px-3.5 py-2 text-sm text-[var(--foreground)] placeholder:text-[var(--foreground-muted)]/60 focus:border-[var(--accent)] focus:outline-none transition-colors disabled:opacity-50',
        className,
      )}
      {...props}
    />
  );
}

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        'w-full rounded-md bg-[var(--background)] border border-[var(--border)] px-3.5 py-2.5 text-sm text-[var(--foreground)] placeholder:text-[var(--foreground-muted)]/60 focus:border-[var(--accent)] focus:outline-none transition-colors disabled:opacity-50',
        className,
      )}
      {...props}
    />
  );
}

