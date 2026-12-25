import { useEffect, useState } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, LinearProgress, Stack, Typography } from '@mui/material';
import { demo, endRental, fetchTenant, type Contract, type Tenant } from '../../api/najem';

type Props = { contract: Contract; close: () => void };
const labels: Record<string, string> = {
  New: 'Nowe', InProgress: 'W toku', Closed: 'Zamknięte', Pending: 'Do zapłaty',
  Paid: 'Opłacone', PartiallyPaid: 'Częściowo opłacone', Overdue: 'Zaległe',
};

export function TenantDialog({ contract, close }: Props) {
  const [data, setData] = useState<Tenant>();
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    fetchTenant(contract.clientId, controller.signal).then(result => {
      if (!controller.signal.aborted) setData(result);
    }).catch(e => {
      if (!controller.signal.aborted) setError(e instanceof Error ? e.message : 'Błąd odczytu.');
    });
    return () => controller.abort();
  }, [contract.clientId]);
  return <Dialog open fullWidth onClose={close}>
    <DialogTitle>Karta najemcy · {contract.client}</DialogTitle>
    <DialogContent>
      {error && <Alert severity="error">{error}</Alert>}
      {!data && !error && <LinearProgress />}
      {data && <Stack spacing={1} sx={{ overflowWrap: 'anywhere' }}>
        <Typography variant="h6">Umowy ({data.contracts.length})</Typography>
        {data.contracts.map(c => <Typography key={c.id}>
          {c.number} · {c.unit} · {c.startDate} – {c.endDate}
        </Typography>)}
        <Typography variant="h6">Naliczenia ({data.charges.length})</Typography>
        {data.charges.map(c => <Typography key={c.id}>
          {c.period} · {c.number} · {c.total.toLocaleString('pl-PL', { style: 'currency', currency: 'PLN' })}
          {' · termin '}{c.dueDate} · {labels[c.status] ?? c.status}
        </Typography>)}
        <Typography variant="h6">Zgłoszenia ({data.tickets.length})</Typography>
        {data.tickets.map(t => <Typography key={t.id}>#{t.id} · {t.title} · {labels[t.status] ?? t.status}</Typography>)}
      </Stack>}
    </DialogContent>
    <DialogActions><Button onClick={close}>Zamknij</Button></DialogActions>
  </Dialog>;
}

export function EndDialog({ contract, close, saved }: Props & { saved: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit() {
    setBusy(true);
    try {
      await endRental(contract);
      saved();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Nie udało się zakończyć umowy.');
      setBusy(false);
    }
  }
  return <Dialog open onClose={busy ? undefined : close}>
    <DialogTitle>Zakończyć umowę {contract.number}?</DialogTitle>
    <DialogContent>
      <Typography>{contract.client} · {contract.unit}</Typography>
      <Typography sx={{ my: 1 }}>Po zakończeniu umowy lokal znów będzie dostępny do wynajęcia.
        {demo ? ' Tryb demonstracyjny symuluje zatwierdzony zwrot.' : ' Operacja wymaga zatwierdzonego protokołu zwrotu.'}
      </Typography>
      {error && <Alert severity="error">{error}</Alert>}
    </DialogContent>
    <DialogActions>
      <Button disabled={busy} onClick={close}>Anuluj</Button>
      <Button color="error" variant="contained" disabled={busy} onClick={submit}>Potwierdź zakończenie</Button>
    </DialogActions>
  </Dialog>;
}
