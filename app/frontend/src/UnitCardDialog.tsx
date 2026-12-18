import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  Typography,
} from '@mui/material';
import { UnitStatusChip } from '../../components/StatusChip';
import type { SalesUnitCard } from '../../types/sprzedaz';

interface UnitCardDialogProps {
  unit: SalesUnitCard | null;
  onClose: () => void;
  onStartReservation: (unit: SalesUnitCard) => void;
}

export function UnitCardDialog({ unit, onClose, onStartReservation }: UnitCardDialogProps) {
  if (!unit) return null;

  return <UnitCardDialogContent key={unit.id} unit={unit} onClose={onClose} onStartReservation={onStartReservation} />;
}

function UnitCardDialogContent({
  unit,
  onClose,
  onStartReservation,
}: {
  unit: SalesUnitCard;
  onClose: () => void;
  onStartReservation: (unit: SalesUnitCard) => void;
}) {
  const [occupiedError, setOccupiedError] = useState<string | null>(null);

  const handleReserveClick = () => {
    if (unit.status !== 'Available') {
      setOccupiedError(
        `Nie można zarezerwować lokalu ${unit.number} — lokal jest już zajęty (aktualny status: ${
          unit.status === 'Reserved' ? 'Zarezerwowany' : unit.status === 'Sold' ? 'Sprzedany' : unit.status
        }).`,
      );
      return;
    }

    onClose();
    onStartReservation(unit);
  };

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
          <span>Karta lokalu {unit.number}</span>
          <UnitStatusChip status={unit.status} />
        </Stack>
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 0.5 }}>
          {occupiedError && <Alert severity="error">{occupiedError}</Alert>}

          <Typography variant="body2" color="text.secondary">
            {unit.investmentName} · Budynek {unit.buildingCode} · Piętro {unit.floorNumber}
          </Typography>

          <Divider />

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: 2,
            }}
          >
            <Box>
              <Typography variant="caption" color="text.secondary">
                Powierzchnia
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                {unit.area.toFixed(2)} m²
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Liczba pokoi
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                {unit.rooms}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Ekspozycja
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                {unit.exposure}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Cena ofertowa
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                {unit.price.toLocaleString('pl-PL')} zł
              </Typography>
            </Box>
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>Zamknij</Button>
        <Button variant="contained" onClick={handleReserveClick}>
          Zarezerwuj lokal
        </Button>
      </DialogActions>
    </Dialog>
  );
}
