import { useState, type FormEvent } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField } from '@mui/material';
import { saveRental, type Contract, type Options } from '../../api/najem';

type Props = { current?: Contract; options: Options; close: () => void; saved: () => void };

export function RentalForm({ current, options, close, saved }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const value = (key: string) => String(data.get(key) ?? '').trim();
    const endDate = value('endDate');
    const startDate = current?.startDate ?? value('startDate');
    const number = current?.number ?? value('number');
    if (!number) return setError('Wpisz numer umowy.');
    if (endDate <= (current?.endDate ?? startDate))
      return setError(current ? 'Wybierz datę późniejszą niż obecny koniec umowy.'
        : 'Koniec umowy musi być późniejszy niż jej początek.');
    setBusy(true);
    try {
      await saveRental({ number, startDate, endDate, rent: Number(value('rent')),
        clientId: current?.clientId ?? Number(value('clientId')), unitId: current?.unitId ?? Number(value('unitId')),
        deposit: current?.deposit ?? Number(value('deposit')), paymentDay: current?.paymentDay ?? Number(value('paymentDay')),
      }, current);
      saved();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Nie udało się zapisać umowy.');
      setBusy(false);
    }
  }
  return <Dialog open fullWidth maxWidth="sm" onClose={busy ? undefined : close}>
    <form onSubmit={submit}>
      <DialogTitle>{current ? 'Przedłuż umowę ' + current.number : 'Nowa umowa najmu'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}
          {current ? <Alert severity="info">{current.client} · {current.unit} · do {current.endDate}</Alert> : <>
            <TextField required label="Numer umowy" name="number" slotProps={{ htmlInput: { maxLength: 255 } }} />
            <TextField select required label="Najemca" name="clientId" defaultValue="">
              {options.clients.map(c => <MenuItem key={c.id} value={c.id}>{c.label} · #{c.id}</MenuItem>)}
            </TextField>
            <TextField select required label="Dostępny lokal" name="unitId" defaultValue="">
              {options.units.map(u => <MenuItem key={u.id} value={u.id}>{u.label}</MenuItem>)}
            </TextField>
            <TextField required type="date" name="startDate" label="Początek umowy"
              slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: '1000-01-01', max: '9999-12-30' } }} />
          </>}
          <TextField required type="date" name="endDate" label="Koniec umowy"
            slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: '9999-12-31' } }} />
          <TextField required type="number" name="rent" label="Czynsz miesięczny (zł)" defaultValue={current?.rent}
            slotProps={{ htmlInput: { min: 0.01, max: 9999999999.99, step: 0.01 } }} />
          {!current && <>
            <TextField required type="number" name="deposit" label="Kaucja (zł)" defaultValue={0}
              slotProps={{ htmlInput: { min: 0, max: 9999999999.99, step: 0.01 } }} />
            <TextField required type="number" name="paymentDay" label="Dzień płatności" defaultValue={10}
              slotProps={{ htmlInput: { min: 1, max: 31, step: 1 } }} />
          </>}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button disabled={busy} onClick={close}>Anuluj</Button>
        <Button disabled={busy} type="submit" variant="contained">Zapisz</Button>
      </DialogActions>
    </form>
  </Dialog>;
}
