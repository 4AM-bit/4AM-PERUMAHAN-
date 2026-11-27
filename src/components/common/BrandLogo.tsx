import { cn } from '@/utils/cn';

interface BrandLogoProps {
  /**
   * 'dark'  = rendered on light backgrounds (Navbar, light cards) -> uses the signature dark-green icon
   * 'light' = rendered on dark Forest Green backgrounds (Footer, Admin Sidebar, Auth Panel) -> uses the crisp white icon
   */
  variant?: 'dark' | 'light';
  showTagline?: boolean;
  className?: string;
}

export function BrandLogo({
  variant = 'dark',
  showTagline = true,
  className,
}: BrandLogoProps) {
  const isLight = variant === 'light';
  const logoSrc = isLight ? '/images/logo-4am-light.png' : '/images/logo-4am-dark.png';

  return (
    <span className={cn('inline-flex items-center gap-3 select-none', className)}>
      <span
        className={cn(
          'flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl transition-transform duration-200 hover:scale-[1.04]',
          isLight ? 'shadow-md ring-1 ring-white/20' : 'shadow-xs ring-1 ring-forest/10',
        )}
      >
        <img
          src={logoSrc}
          alt="Logo 4 AM PERUMAHAN"
          className="h-full w-full object-contain"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-heading text-base sm:text-lg font-extrabold tracking-[0.08em]',
            isLight ? 'text-white' : 'text-forest',
          )}
        >
          4 AM PERUMAHAN
        </span>
        {showTagline && (
          <span
            className={cn(
              'mt-0.5 text-[10px] font-medium tracking-[0.04em]',
              isLight ? 'text-gold/90' : 'text-muted',
            )}
          >
            Hunian Nyaman, Masa Depan Lebih Baik
          </span>
        )}
      </span>
    </span>
  );
}
