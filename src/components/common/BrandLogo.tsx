import { cn } from '@/utils/cn';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  className?: string;
}

export function BrandLogo({ variant = 'dark', className }: BrandLogoProps) {
  const isLight = variant === 'light';

  return (
    <span className={cn('inline-flex items-center gap-3 select-none', className)}>
      <span
        className={cn(
          'flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl shadow-xs transition-transform duration-200 hover:scale-[1.03]',
          isLight
            ? 'ring-1 ring-gold/40 bg-forest-dark'
            : 'ring-1 ring-forest/15 bg-forest',
        )}
      >
        <img
          src="/images/logo-4am-perumahan.jpg"
          alt="Logo 4 AM PERUMAHAN"
          className="h-full w-full object-cover scale-125"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-heading text-base sm:text-lg font-extrabold tracking-[0.1em]',
            isLight ? 'text-white' : 'text-forest',
          )}
        >
          4 AM PERUMAHAN
        </span>
        <span
          className={cn(
            'mt-0.5 text-[10px] font-medium uppercase tracking-[0.18em]',
            isLight ? 'text-gold/85' : 'text-muted',
          )}
        >
          Modern Property Developer
        </span>
      </span>
    </span>
  );
}
