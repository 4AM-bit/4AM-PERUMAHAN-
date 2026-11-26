import type { BadgeVariant } from '@/components/ui/Badge';
import type { ProjectStatus, UnitAvailability } from '@/types';

export const PROJECT_STATUS_META: Record<ProjectStatus, { label: string; variant: BadgeVariant }> =
  {
    launching: { label: 'Tahap Perdana', variant: 'gold' },
    selling: { label: 'Dipasarkan', variant: 'emerald' },
    limited: { label: 'Unit Terbatas', variant: 'warning' },
    sold_out: { label: 'Terjual Habis', variant: 'neutral' },
  };

export const AVAILABILITY_META: Record<
  UnitAvailability,
  { label: string; variant: BadgeVariant }
> = {
  available: { label: 'Tersedia', variant: 'emerald' },
  reserved: { label: 'Terbatas', variant: 'warning' },
  sold: { label: 'Terjual', variant: 'neutral' },
  inactive: { label: 'Nonaktif', variant: 'neutral' },
};
