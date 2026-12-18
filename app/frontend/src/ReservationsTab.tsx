import { useState } from 'react';
import {
  Box,
  Button,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import HomeWorkOutlinedIcon from '@mui/icons-material/HomeWorkOutlined';
import { cancelReservation } from '../../api/sprzedaz';
import { ReservationStatusChip, UnitStatusChip } from '../../components/StatusChip';
import type { ClientDto, ReservationDto, ReservationStatus, SalesUnitCard } from '../../types/sprzedaz';
import { ReservationDialog } from './ReservationDialog';
import { UnitCardDialog } from './UnitCardDialog';

interface ReservationsTabProps {
  reservations: ReservationDto[];
  units: SalesUnitCard[];
  clients: ClientDto[];
  statusFilter: ReservationStatus | '';
  onStatusFilterChange: (value: ReservationStatus | '') => void;
  onRefresh: (usingSampleData: boolean, message: string, isError?: boolean) => void;
}

export function ReservationsTab({
  reservations,
  units,
  clients,
  statusFilter,
  onStatusFilterChange,
  onRefresh,
}: ReservationsTabProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [preselectedUnit, setPreselectedUnit] = useState<SalesUnitCard | null>(null);
  const [cardUnit, setCardUnit] = useState<SalesUnitCard | null>(null);
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  const handleOpenNewReservation = (unit: SalesUnitCard | null) => {
    setPreselectedUnit(unit);
    setDialogOpen(true);
  };

  const handleCancel = async (reservation: ReservationDto) => {
    setCancellingId(reservation.id);
    try {
      const result = await cancelReservation(reservation.id);
      onRefresh(
        result.usingSampleData,
        `Anulowano rezerwację lokalu ${reservation.unitNumber}; lokal wrócił do statusu Dostępny.`,
      );
    } catch (err) {
      onRefresh(
        false,
        err instanceof Error ? err.message : 'Nie udało się anulować rezerwacji.',
        true,
      );
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <Stack spacing={3}>
      {/* Przykładowe karty lokali do zakładania rezerwacji bezpośrednio z karty lokalu */}
      <Paper sx={{ p: 2.5 }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', mb: 2, gap: 1 }}
        >
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              Szybka rezerwacja z karty lokalu
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Kliknij kartę lokalu, aby założyć rezerwację lub sprawdzić komunikat blokady dla zajętego lokalu.
            </Typography>
          </Box>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenNewReservation(null)}>
            Nowa rezerwacja
          </Button>
        </Stack>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
            gap: 2,
          }}
        >
          {units.map((unit) => (
            <Paper
              key={unit.id}
              variant="outlined"
              onClick={() => setCardUnit(unit)}
              sx={{
                p: 2,
                cursor: 'pointer',
                transition: 'border-color 0.15s ease',
                '&:hover': { borderColor: 'primary.main' },
              }}
            >
              <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
                  <HomeWorkOutlinedIcon fontSize="small" color="primary" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    {unit.number}
                  </Typography>
                </Stack>
                <UnitStatusChip status={unit.status} />
              </Stack>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                {unit.investmentName}
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.75 }}>
                {unit.area.toFixed(1)} m² · {unit.rooms} pok. · {unit.price.toLocaleString('pl-PL')} zł
              </Typography>
            </Paper>
          ))}
        </Box>
      </Paper>

      <Paper sx={{ p: 2 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            Lista rezerwacji ({reservations.length})
          </Typography>
          <TextField
            select
            size="small"
            label="Status rezerwacji"
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value as ReservationStatus | '')}
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="">Wszystkie</MenuItem>
            <MenuItem value="Active">Aktywne</MenuItem>
            <MenuItem value="Expired">Wygasłe</MenuItem>
            <MenuItem value="Cancelled">Anulowane</MenuItem>
            <MenuItem value="Completed">Zrealizowane</MenuItem>
          </TextField>
        </Stack>
      </Paper>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Lokal</TableCell>
              <TableCell>Status lokalu</TableCell>
              <TableCell>Klient</TableCell>
              <TableCell>Ważna do</TableCell>
              <TableCell align="right">Opłata</TableCell>
              <TableCell>Status rezerwacji</TableCell>
              <TableCell align="right">Akcje</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {reservations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                  <Typography variant="body2" color="text.secondary">
                    Brak rezerwacji dla wybranego filtra.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              reservations.map((reservation) => (
                <TableRow key={reservation.id} hover>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {reservation.unitNumber}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <UnitStatusChip status={reservation.unitStatus} />
                  </TableCell>
                  <TableCell>{reservation.clientDisplayName}</TableCell>
                  <TableCell>{reservation.validUntil}</TableCell>
                  <TableCell align="right">{reservation.fee.toLocaleString('pl-PL')} zł</TableCell>
                  <TableCell>
                    <ReservationStatusChip status={reservation.status} />
                  </TableCell>
                  <TableCell align="right">
                    {reservation.status === 'Active' && (
                      <Button
                        size="small"
                        color="error"
                        variant="outlined"
                        startIcon={<CancelOutlinedIcon />}
                        disabled={cancellingId === reservation.id}
                        onClick={() => handleCancel(reservation)}
                      >
                        {cancellingId === reservation.id ? 'Anulowanie...' : 'Anuluj'}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <UnitCardDialog
        unit={cardUnit}
        onClose={() => setCardUnit(null)}
        onStartReservation={(unit) => handleOpenNewReservation(unit)}
      />

      <ReservationDialog
        open={dialogOpen}
        units={units}
        clients={clients}
        preselectedUnit={preselectedUnit}
        onClose={() => setDialogOpen(false)}
        onCreated={(created, usingSample) =>
          onRefresh(
            usingSample,
            `Założono rezerwację lokalu ${created.unitNumber} dla klienta ${created.clientDisplayName}.`,
          )
        }
      />
    </Stack>
  );
}
