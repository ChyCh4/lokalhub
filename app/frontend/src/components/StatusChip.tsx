import { Chip } from '@mui/material';
import type { ChipProps } from '@mui/material';
import type { ReservationStatus, UnitStatus } from '../types/sprzedaz';

const unitStatusConfig: Record<UnitStatus, { label: string; color: ChipProps['color'] }> = {
  Available: { label: 'Dostępny', color: 'success' },
  Reserved: { label: 'Zarezerwowany', color: 'warning' },
  Sold: { label: 'Sprzedany', color: 'error' },
  Rented: { label: 'Wynajęty', color: 'info' },
  Withdrawn: { label: 'Wycofany', color: 'default' },
};

const reservationStatusConfig: Record<ReservationStatus, { label: string; color: ChipProps['color'] }> = {
  Active: { label: 'Aktywna', color: 'warning' },
  Expired: { label: 'Wygasła', color: 'default' },
  Cancelled: { label: 'Anulowana', color: 'error' },
  Completed: { label: 'Zrealizowana', color: 'success' },
};

export function UnitStatusChip({ status }: { status: UnitStatus }) {
  const cfg = unitStatusConfig[status];
  return <Chip label={cfg.label} color={cfg.color} size="small" variant="filled" />;
}

export function ReservationStatusChip({ status }: { status: ReservationStatus }) {
  const cfg = reservationStatusConfig[status];
  return <Chip label={cfg.label} color={cfg.color} size="small" variant="outlined" />;
}
