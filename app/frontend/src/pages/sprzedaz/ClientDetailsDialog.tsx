import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { fetchClientDetails, formatClientName } from '../../api/sprzedaz';
import { ReservationStatusChip } from '../../components/StatusChip';
import type { ClientDetailsDto } from '../../types/sprzedaz';

interface ClientDetailsDialogProps {
  clientId: number | null;
  onClose: () => void;
}

export function ClientDetailsDialog({ clientId, onClose }: ClientDetailsDialogProps) {
  if (clientId === null) return null;

  return <ClientDetailsDialogContent key={clientId} clientId={clientId} onClose={onClose} />;
}

function ClientDetailsDialogContent({ clientId, onClose }: { clientId: number; onClose: () => void }) {
  const [details, setDetails] = useState<ClientDetailsDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchClientDetails(clientId)
      .then((res) => {
        if (!cancelled) setDetails(res.data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Nie udało się pobrać szczegółów klienta.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [clientId]);

  return (
    <Dialog open onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {details ? `Kartoteka klienta: ${formatClientName(details)}` : 'Szczegóły klienta'}
      </DialogTitle>
      <DialogContent>
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress size={28} />
          </Box>
        )}

        {error && <Alert severity="error">{error}</Alert>}

        {details && !loading && (
          <Stack spacing={2.5} sx={{ mt: 0.5 }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  E-mail
                </Typography>
                <Typography variant="body2">{details.email}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Telefon
                </Typography>
                <Typography variant="body2">{details.phone}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  {details.kind === 'Company' ? 'NIP' : 'PESEL'}
                </Typography>
                <Typography variant="body2">
                  {(details.kind === 'Company' ? details.taxId : details.pesel) || '—'}
                </Typography>
              </Box>
            </Stack>

            <Divider />

            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                Historia rezerwacji ({details.reservations.length})
              </Typography>
              {details.reservations.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  Brak rezerwacji przypisanych do klienta.
                </Typography>
              ) : (
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Lokal</TableCell>
                      <TableCell>Ważna do</TableCell>
                      <TableCell align="right">Opłata</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {details.reservations.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell>{r.unitNumber}</TableCell>
                        <TableCell>{r.validUntil}</TableCell>
                        <TableCell align="right">{r.fee.toLocaleString('pl-PL')} zł</TableCell>
                        <TableCell>
                          <ReservationStatusChip status={r.status} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </Box>

            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                Umowy sprzedaży ({details.saleContracts.length})
              </Typography>
              {details.saleContracts.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  Brak umów sprzedaży.
                </Typography>
              ) : (
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Numer umowy</TableCell>
                      <TableCell>Lokal</TableCell>
                      <TableCell>Data podpisania</TableCell>
                      <TableCell align="right">Cena</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {details.saleContracts.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell>{c.number}</TableCell>
                        <TableCell>{c.unitNumber}</TableCell>
                        <TableCell>{c.signedAt}</TableCell>
                        <TableCell align="right">{c.price.toLocaleString('pl-PL')} zł</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </Box>
          </Stack>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>Zamknij</Button>
      </DialogActions>
    </Dialog>
  );
}
