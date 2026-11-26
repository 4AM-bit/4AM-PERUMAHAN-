import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  action?: ReactNode;
  light?: boolean;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  action,
  light = false,
  className,
}: SectionHeadingProps) {
  const isCentered = align === 'center';

  return (
    <div
      className={cn(
        'flex flex-col gap-4',
        !isCentered && action ? 'md:flex-row md:items-end md:justify-between' : '',
        isCentered ? 'items-center text-center mx-auto max-w-2xl' : 'max-w-none',
        className,
      )}
    >
      <div className={cn('space-y-3', !isCentered && 'max-w-2xl')}>
        <div
          className={cn(
            'inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em]',
            light ? 'text-gold' : 'text-emerald',
          )}
        >
          <span
            className={cn(
              'h-px w-6',
              light ? 'bg-gold' : 'bg-gold-dark',
            )}
            aria-hidden="true"
          />
          <span>{eyebrow}</span>
        </div>
        <h2
          className={cn(
            'text-3xl sm:text-4xl font-bold leading-tight tracking-tight',
            light ? 'text-white' : 'text-forest',
          )}
        >
          {title}
        </h2>
        {description && (
          <p
            className={cn(
              'text-base leading-relaxed',
              light ? 'text-white/75' : 'text-muted',
            )}
          >
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
