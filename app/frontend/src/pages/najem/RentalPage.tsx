import { useEffect, useState } from 'react';
import { Alert, Button, Chip, LinearProgress, Paper, Stack, Tab, Tabs, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { demo, loadRentals, type Contract, type Options } from '../../api/najem';
import { TenantDialog, EndDialog } from './RentalDialogs';
import { RentalForm } from './RentalForm';

const cash = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' });
const ending = (c: Contract) => c.daysLeft !== null && c.daysLeft >= 0 && c.daysLeft <= 60;
const date = (s: string) => s.split('-').reverse().join('.');
function status(c: Contract) {
  if (c.status === 'Ended') return 'Zakończona';
  if (c.status === 'Terminated') return 'Rozwiązana';
  if (c.daysLeft !== null && c.daysLeft < 0) return 'Po terminie zwrotu';
  if (c.daysLeft === 0) return 'Kończy się dziś';
  if (c.daysLeft === 1) return 'Został 1 dzień';
  return ending(c) ? 'Do końca ' + c.daysLeft + ' dni' : 'Aktywna';
}

export function RentalPage() {
  const [filter, setFilter] = useState(0);
  const [revision, setRevision] = useState(0);
  const [data, setData] = useState<[Contract[], Options]>();
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [tenant, setTenant] = useState<Contract>();
  const [closing, setClosing] = useState<Contract>();
  const [editing, setEditing] = useState<Contract | 'new'>();
  useEffect(() => {
    const controller = new AbortController();
    loadRentals(controller.signal).then(result => {
      if (!controller.signal.aborted) setData(result);
    }).catch(e => {
      if (!controller.signal.aborted) setError(e instanceof Error ? e.message : 'Błąd połączenia.');
    });
    return () => controller.abort();
  }, [revision]);

  function refresh() {
    setData(undefined);
    setError('');
    setRevision(n => n + 1);
  }
  const rows = data?.[0] ?? [];
  const options = data?.[1];
  const groups = [rows, rows.filter(c => c.overdue), rows.filter(ending)];
  const canCreate = options?.canEdit && !!options?.units.length && !!options.clients.length;
  return <Stack spacing={2} sx={{ maxWidth: { xs: "calc(100vw - 32px)", sm: "calc(100vw - 48px)", md: "100%" } }}>
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'space-between' }}>
      <Typography variant="h5" component="h1">Umowy najmu</Typography>
      <Stack direction="row" spacing={1}>
        <Button onClick={refresh}>Odśwież</Button>
        <Button variant="contained" disabled={!canCreate} onClick={() => setEditing('new')}>Nowa umowa</Button>
      </Stack>
    </Stack>
    {demo && <Alert severity="info">Dane przykładowe. Zmiany znikną po przeładowaniu strony.</Alert>}
    {message && <Alert severity="success" onClose={() => setMessage('')}>{message}</Alert>}
    {error && <Alert severity="error">{error}</Alert>}
    {!data && !error && <LinearProgress />}
    {data && options?.canEdit && !canCreate && <Alert severity="info">Do utworzenia umowy potrzebny jest klient i wolny lokal na wynajem.</Alert>}
    {data && <Paper sx={{ minWidth: 0 }}>
      <Tabs value={filter} onChange={(_, value) => setFilter(value)} variant="scrollable" aria-label="Filtry najmu">
        {['Wszystkie', 'Z zaległością', 'Kończące się do 60 dni'].map((name, i) =>
          <Tab key={name} label={name + ' (' + groups[i].length + ')'} />)}
      </Tabs>
      <TableContainer>
        <Table aria-label="Umowy najmu" sx={{
          '@media (max-width: 720px)': {
            '& thead': { display: 'none' },
            '& tbody, & tr, & td': { display: 'block' },
            '& tr': { p: 2, borderBottom: '1px solid', borderColor: 'divider' },
            '& td': { p: 0.4, border: 0, overflowWrap: 'anywhere' },
            '& td:nth-of-type(4)': { fontWeight: 600 },
          },
        }}>
          <TableHead><TableRow>{['Umowa / lokal', 'Najemca', 'Okres', 'Czynsz', 'Stan', 'Akcje'].map(h =>
            <TableCell key={h}>{h}</TableCell>)}</TableRow></TableHead>
          <TableBody>{groups[filter].map(c => <TableRow key={c.id}>
            <TableCell><strong>{c.number}</strong><br />{c.unit}</TableCell>
            <TableCell><Button onClick={() => setTenant(c)}>{c.client}</Button></TableCell>
            <TableCell>{date(c.startDate)} – {date(c.endDate)}</TableCell>
            <TableCell>{cash.format(c.rent)}</TableCell>
            <TableCell><Stack spacing={0.5} sx={{ alignItems: 'start' }}>
              <Chip size="small" label={status(c)} color={c.daysLeft !== null && c.daysLeft <= 30
                ? 'warning' : ending(c) ? 'info' : 'default'} />
              {c.overdue && <Chip size="small" color="error" label="Zaległość" />}
            </Stack></TableCell>
            <TableCell>{options?.canEdit && c.status === 'Active' && <Stack>
              <Button onClick={() => setEditing(c)}>Przedłuż</Button>
              <Button color="error" onClick={() => setClosing(c)}>Zakończ</Button>
            </Stack>}</TableCell>
          </TableRow>)}</TableBody>
        </Table>
      </TableContainer>
      {!groups[filter].length && <Typography sx={{ p: 3 }}>Brak umów dla wybranego filtra.</Typography>}
    </Paper>}
    {tenant && <TenantDialog contract={tenant} close={() => setTenant(undefined)} />}
    {closing && <EndDialog contract={closing} close={() => setClosing(undefined)} saved={() => {
      setClosing(undefined);
      setMessage('Zakończono umowę.');
      setFilter(0);
      refresh();
    }} />}
    {editing && options && <RentalForm current={editing === 'new' ? undefined : editing}
      options={options} close={() => setEditing(undefined)} saved={() => {
        setMessage(editing === 'new' ? 'Dodano umowę.' : 'Przedłużono umowę.');
        setEditing(undefined);
        setFilter(0);
        refresh();
      }} />}
  </Stack>;
}
