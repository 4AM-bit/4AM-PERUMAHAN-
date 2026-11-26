import { Link } from 'react-router-dom';
import { ArrowLeft, Layers } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { buttonVariants } from '@/components/ui/buttonVariants';

interface PhasePlaceholderPageProps {
  title: string;
  phaseLabel: string;
  description: string;
}

export function PhasePlaceholderPage({
  title,
  phaseLabel,
  description,
}: PhasePlaceholderPageProps) {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
      <div className="w-full rounded-3xl border border-forest/10 bg-surface p-8 shadow-card sm:p-12">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-forest/8 text-forest">
          <Layers className="h-7 w-7" aria-hidden="true" />
        </div>
        <Badge variant="gold" className="mb-4">
          {phaseLabel}
        </Badge>
        <h1 className="font-heading text-2xl font-bold text-forest sm:text-3xl">
          {title}
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
          {description}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link to="/" className={buttonVariants({ variant: 'primary', size: 'md' })}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </section>
  );
}
