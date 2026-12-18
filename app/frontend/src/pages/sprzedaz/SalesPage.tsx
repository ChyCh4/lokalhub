import { useEffect, useState } from 'react';
import { Alert, Box, Paper, Stack, Tab, Tabs, Typography } from '@mui/material';
import { fetchClients, fetchReservations, getSampleUnits } from '../../api/sprzedaz';
import type { ClientDto, ClientKind, ReservationDto, ReservationStatus, SalesUnitCard } from '../../types/sprzedaz';
import { ClientsTab } from './ClientsTab';
import { ReservationsTab } from './ReservationsTab';

export function SalesPage() {
  const [activeTab, setActiveTab] = useState<'clients' | 'reservations'>('clients');
  const [clients, setClients] = useState<ClientDto[]>([]);
  const [reservations, setReservations] = useState<ReservationDto[]>([]);
  const [units, setUnits] = useState<SalesUnitCard[]>(() => getSampleUnits());
  const [usingSampleData, setUsingSampleData] = useState(false);

  const [clientSearch, setClientSearch] = useState('');
  const [clientKindFilter, setClientKindFilter] = useState<ClientKind | ''>('');
  const [reservationStatusFilter, setReservationStatusFilter] = useState<ReservationStatus | ''>('');
  const [refreshTick, setRefreshTick] = useState(0);

  const [feedback, setFeedback] = useState<{ severity: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      fetchClients(clientSearch, clientKindFilter),
      fetchReservations(reservationStatusFilter),
    ])
      .then(([clientsRes, reservationsRes]) => {
        if (cancelled) return;
        setClients(clientsRes.data);
        setReservations(reservationsRes.data);
        setUnits(getSampleUnits());
        setUsingSampleData(clientsRes.usingSampleData || reservationsRes.usingSampleData);
      })
      .catch((err) => {
        if (cancelled) return;
        setFeedback({
          severity: 'error',
          message: err instanceof Error ? err.message : 'Błąd wczytywania danych sprzedaży.',
        });
      });

    return () => {
      cancelled = true;
    };
  }, [clientSearch, clientKindFilter, reservationStatusFilter, refreshTick]);

  const handleActionComplete = (sampleMode: boolean, message: string, isError = false) => {
    setUsingSampleData((prev) => prev || sampleMode);
    setFeedback({ severity: isError ? 'error' : 'success', message });
    setRefreshTick((prev) => prev + 1);
  };

  return (
    <Stack spacing={2.5}>
      <Paper sx={{ p: 2.5 }}>
        <Typography variant="h5" gutterBottom>
          Sprzedaż: klienci i rezerwacje
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Kartoteka klientów oraz rezerwacje lokali z blokadą podwójnej rezerwacji.
        </Typography>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mt: 2 }}>
          <Tabs
            value={activeTab}
            onChange={(_, val: 'clients' | 'reservations') => setActiveTab(val)}
          >
            <Tab label={`Klienci (${clients.length})`} value="clients" />
            <Tab label={`Rezerwacje i lokale (${reservations.length})`} value="reservations" />
          </Tabs>
        </Box>
      </Paper>

      {usingSampleData && (
        <Alert severity="info">
          Tryb danych przykładowych — brak połączenia z lokalnym API. Po uruchomieniu back-endu i bazy MySQL ekran
          automatycznie przełączy się na endpointy <code>/api/clients</code> i <code>/api/reservations</code>.
        </Alert>
      )}

      {feedback && (
        <Alert severity={feedback.severity} onClose={() => setFeedback(null)}>
          {feedback.message}
        </Alert>
      )}

      {activeTab === 'clients' ? (
        <ClientsTab
          clients={clients}
          search={clientSearch}
          kindFilter={clientKindFilter}
          onSearchChange={setClientSearch}
          onKindFilterChange={setClientKindFilter}
          onClientSaved={(sampleMode, msg) => handleActionComplete(sampleMode, msg)}
        />
      ) : (
        <ReservationsTab
          reservations={reservations}
          units={units}
          clients={clients}
          statusFilter={reservationStatusFilter}
          onStatusFilterChange={setReservationStatusFilter}
          onRefresh={handleActionComplete}
        />
      )}
    </Stack>
  );
}
