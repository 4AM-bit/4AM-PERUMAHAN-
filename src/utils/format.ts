/**
 * Format numeric IDR amount to Indonesian Rupiah display string.
 */
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Compact Rupiah label for property cards (e.g., "Rp 1,45 M" or "Rp 890 Jt").
 */
export function formatRupiahCompact(amount: number): string {
  if (amount >= 1_000_000_000) {
    const billions = amount / 1_000_000_000;
    const formatted = Number.isInteger(billions)
      ? billions.toString()
      : billions.toFixed(2).replace('.', ',').replace(/0$/, '');
    return `Rp ${formatted} M`;
  }
  if (amount >= 1_000_000) {
    const millions = Math.round(amount / 1_000_000);
    return `Rp ${millions} Jt`;
  }
  return formatRupiah(amount);
}

/**
 * Format area in square meters.
 */
export function formatArea(squareMeters: number): string {
  return `${squareMeters} m²`;
}
