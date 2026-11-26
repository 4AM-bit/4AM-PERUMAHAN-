import type { HTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export type BadgeVariant = 'forest' | 'emerald' | 'gold' | 'neutral' | 'warning' | 'danger';

const badgeStyles: Record<BadgeVariant, string> = {
  forest: 'bg-forest text-white',
  emerald: 'bg-emerald/12 text-emerald border border-emerald/20',
  gold: 'bg-gold/20 text-forest-dark border border-gold/40',
  neutral: 'bg-warm-stone text-charcoal/80 border border-forest/10',
  warning: 'bg-amber-50 text-amber-800 border border-amber-200',
  danger: 'bg-red-50 text-red-700 border border-red-200',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ className, variant = 'neutral', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-wide',
        badgeStyles[variant],
        className,
      )}
      {...props}
    />
  );
}
