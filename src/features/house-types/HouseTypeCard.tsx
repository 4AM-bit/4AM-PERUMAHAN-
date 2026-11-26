import { Link } from 'react-router-dom';
import { ArrowUpRight, Bath, BedDouble, Car, Home, MapPin, Maximize2 } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { buttonVariants } from '@/components/ui/buttonVariants';
import type { HouseTypeSummary } from '@/types';
import { formatArea, formatRupiah } from '@/utils/format';
import { AVAILABILITY_META } from '@/utils/propertyMeta';

interface HouseTypeCardProps {
  house: HouseTypeSummary;
}

export function HouseTypeCard({ house }: HouseTypeCardProps) {
  const avail = AVAILABILITY_META[house.availability];

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-forest/10 bg-surface shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-forest/20 hover:shadow-card-hover">
      <div className="relative aspect-[4/3] overflow-hidden bg-warm-stone">
        <img
          src={house.imageUrl}
          alt={`${house.name} — ${house.projectName}`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3">
          <Badge variant={avail.variant} className="bg-surface/95 backdrop-blur-xs">
            {avail.label} • {house.availableCount} Unit
          </Badge>
        </div>
        <div className="absolute right-3 bottom-3 rounded-lg bg-forest-dark/80 px-2.5 py-1 text-[11px] font-semibold text-gold backdrop-blur-xs">
          {house.category}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-emerald">
            {house.projectName}
          </p>
        </div>

        <h3 className="mt-1 font-heading text-lg font-bold text-forest transition-colors group-hover:text-emerald">
          {house.name}
        </h3>

        <div className="mt-1 flex items-center gap-1 text-xs text-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald/80" aria-hidden="true" />
          <span className="truncate">{house.location}</span>
        </div>

        <p className="mt-2.5 font-heading text-lg font-extrabold text-charcoal">
          {formatRupiah(house.price)}
        </p>

        {/* Architectural Specs */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 border-y border-forest/8 py-3.5 text-xs text-muted">
          <div className="flex items-center gap-1.5">
            <Maximize2 className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
            <span>
              LT <strong className="text-charcoal">{formatArea(house.landArea)}</strong>
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Home className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
            <span>
              LB <strong className="text-charcoal">{formatArea(house.buildingArea)}</strong>
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <BedDouble className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
            <span>
              <strong className="text-charcoal">{house.bedrooms}</strong> Kamar Tidur
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Bath className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
            <span>
              <strong className="text-charcoal">{house.bathrooms}</strong> K. Mandi
            </span>
          </div>
        </div>

        <div className="mt-3.5 flex items-center justify-between text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Car className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
            {house.carport} Carport • {house.floors} Lantai
          </span>
        </div>

        <div className="mt-5 pt-1">
          <Link
            to={`/rumah/${house.slug}`}
            className={buttonVariants({
              variant: 'primary',
              size: 'sm',
              className: 'w-full',
            })}
          >
            Lihat Detail & Denah
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
