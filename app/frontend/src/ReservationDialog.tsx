import { useState } from 'react';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { createReservation, formatClientName } from '../../api/sprzedaz';
import { UnitStatusChip } from '../../components/StatusChip';
import type { ClientDto, ReservationDto, SalesUnitCard } from '../../types/sprzedaz';

interface ReservationDialogProps {
  open: boolean;
  units: SalesUnitCard[];
  clients: ClientDto[];
  preselectedUnit: SalesUnitCard | null;
  onClose: () => void;
  onCreated: (reservation: ReservationDto, usingSampleData: boolean) => void;
}

function defaultValidUntil(): string {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().slice(0, 10);
}

export function ReservationDialog(props: ReservationDialogProps) {
  if (!props.open) return null;

  return (
    <ReservationDialogContent
      key={props.preselectedUnit?.id ?? 'general'}
      units={props.units}
      clients={props.clients}
      preselectedUnit={props.preselectedUnit}
      onClose={props.onClose}
      onCreated={props.onCreated}
    />
  );
}

function ReservationDialogContent({
  units,
  clients,
  preselectedUnit,
  onClose,
  onCreated,
}: Omit<ReservationDialogProps, 'open'>) {
  const [unitId, setUnitId] = useState<number>(() => preselectedUnit?.id ?? units[0]?.id ?? 0);
  const [clientId, setClientId] = useState<number>(() => clients[0]?.id ?? 0);
  const [validUntil, setValidUntil] = useState<string>(defaultValidUntil);
  const [fee, setFee] = useState<string>('5000');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedUnit = units.find((u) => u.id === unitId) ?? preselectedUnit;
  const isUnitOccupied = selectedUnit !== null && selectedUnit !== undefined && selectedUnit.status !== 'Available';

  const handleSubmit = async () => {
    if (!unitId || !clientId) {
      setError('Wybierz lokal oraz klienta.');
      return;
    }

    const numericFee = Number(fee);
    if (Number.isNaN(numericFee) || numericFee < 0) {
      setError('Opłata rezerwacyjna musi być liczbą nieujemną.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const result = await createReservation({
        unitId,
        clientId,
        validUntil,
        fee: numericFee,
        salesRepId: 'demo-jakub',
      });
      onCreated(result.data, result.usingSampleData);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się utworzyć rezerwacji.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {preselectedUnit
          ? `Rezerwacja z karty lokalu ${preselectedUnit.number}`
          : 'Nowa rezerwacja lokalu'}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}

          {isUnitOccupied && selectedUnit && (
            <Alert severity="warning">
              Lokal <strong>{selectedUnit.number}</strong> ma obecnie status niedostępny do rezerwacji (
              {selectedUnit.status === 'Reserved' ? 'Zarezerwowany' : 'Zajęty / Sprzedany'}). Próba zapisu zostanie
              odrzucona z komunikatem o zajętości lokalu.
            </Alert>
          )}

          <TextField
            select
            label="Lokal"
            value={unitId || ''}
            disabled={preselectedUnit !== null}
            onChange={(e) => {
              setUnitId(Number(e.target.value));
              setError(null);
            }}
            fullWidth
          >
            {units.map((u) => (
              <MenuItem key={u.id} value={u.id}>
                <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', width: '100%', justifyContent: 'space-between' }}>
                  <Typography variant="body2">
                    {u.number} · {u.investmentName} ({u.area} m²)
                  </Typography>
                  <UnitStatusChip status={u.status} />
                </Stack>
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Klient"
            value={clientId || ''}
            onChange={(e) => setClientId(Number(e.target.value))}
            fullWidth
          >
            {clients.map((c) => (
              <MenuItem key={c.id} value={c.id}>
                {formatClientName(c)} ({c.email})
              </MenuItem>
            ))}
          </TextField>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              label="Rezerwacja ważna do"
              type="date"
              value={validUntil}
              onChange={(e) => setValidUntil(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
              fullWidth
            />
            <TextField
              label="Opłata rezerwacyjna (zł)"
              type="number"
              value={fee}
              onChange={(e) => setFee(e.target.value)}
              fullWidth
            />
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={submitting}>
          Anuluj
        </Button>
        <Button variant="contained" onClick={handleSubmit} disabled={submitting || clients.length === 0}>
          {submitting ? 'Rezerwowanie...' : 'Załóż rezerwację'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
