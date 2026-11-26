import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { buttonVariants } from '@/components/ui/buttonVariants';
import type { ProjectSummary } from '@/types';
import { formatRupiahCompact } from '@/utils/format';
import { PROJECT_STATUS_META } from '@/utils/propertyMeta';

interface ProjectCardProps {
  project: ProjectSummary;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const statusMeta = PROJECT_STATUS_META[project.status];
  const soldPercent = Math.round(
    ((project.totalUnits - project.availableUnits) / project.totalUnits) * 100,
  );

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-forest/10 bg-surface shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover">
      <div className="relative aspect-[4/3] overflow-hidden bg-warm-stone">
        <img
          src={project.imageUrl}
          alt={project.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-4 left-4 flex items-center gap-2">
          <Badge variant={statusMeta.variant} className="bg-surface/95 backdrop-blur-xs">
            {statusMeta.label}
          </Badge>
        </div>
        <div className="absolute right-4 bottom-4 rounded-xl bg-forest-dark/88 px-3.5 py-2 text-right backdrop-blur-xs">
          <p className="text-[10px] font-medium uppercase tracking-wider text-gold">Mulai Dari</p>
          <p className="font-heading text-sm font-bold text-white">
            {formatRupiahCompact(project.startingPrice)}
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-1.5 text-xs font-medium text-emerald">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{project.location}</span>
        </div>

        <h3 className="mt-2 font-heading text-xl font-bold text-forest transition-colors group-hover:text-emerald">
          {project.name}
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-muted">{project.tagline}</p>

        {/* Highlights */}
        <ul className="mt-4 space-y-1.5">
          {project.highlights.map((highlight) => (
            <li key={highlight} className="flex items-center gap-2 text-xs text-charcoal/80">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald" aria-hidden="true" />
              <span>{highlight}</span>
            </li>
          ))}
        </ul>

        {/* Availability Bar */}
        <div className="mt-5 border-t border-forest/8 pt-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-muted">
              Tersisa <strong className="text-forest">{project.availableUnits}</strong> dari{' '}
              {project.totalUnits} unit
            </span>
            <span className="font-semibold text-emerald">{soldPercent}% Terjual</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-warm-stone">
            <div
              className="h-full rounded-full bg-emerald transition-all duration-500"
              style={{ width: `${soldPercent}%` }}
            />
          </div>
        </div>

        <div className="mt-6">
          <Link
            to={`/proyek/${project.slug}`}
            className={buttonVariants({
              variant: 'outline',
              size: 'md',
              className:
                'w-full justify-between group-hover:border-forest group-hover:bg-forest group-hover:text-white',
            })}
          >
            <span>Lihat Detail Proyek</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
