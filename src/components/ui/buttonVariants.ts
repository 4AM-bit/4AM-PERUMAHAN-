import { cn } from '@/utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'gold' | 'outline' | 'ghost' | 'light';
export type ButtonSize = 'sm' | 'md' | 'lg';

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-forest text-white hover:bg-forest-light active:bg-forest-dark shadow-xs border border-transparent',
  secondary:
    'bg-emerald text-white hover:bg-emerald-light active:bg-forest shadow-xs border border-transparent',
  gold:
    'bg-gold text-forest-dark font-semibold hover:bg-gold-light active:bg-gold-dark shadow-xs border border-transparent',
  outline:
    'bg-transparent text-forest border border-forest/25 hover:border-forest hover:bg-forest/5',
  ghost: 'bg-transparent text-charcoal hover:bg-forest/6 hover:text-forest border border-transparent',
  light:
    'bg-white text-forest hover:bg-warm-white border border-white/20 shadow-xs',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-sm rounded-lg gap-1.5',
  md: 'h-11 px-5 text-sm rounded-xl gap-2',
  lg: 'h-12 px-6 text-base rounded-xl gap-2.5',
};

export function buttonVariants({
  variant = 'primary',
  size = 'md',
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  return cn(
    'inline-flex items-center justify-center font-medium transition-all duration-200 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none',
    variantStyles[variant],
    sizeStyles[size],
    className,
  );
}
