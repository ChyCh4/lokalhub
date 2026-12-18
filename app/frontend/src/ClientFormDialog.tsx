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
} from '@mui/material';
import { createClient, updateClient } from '../../api/sprzedaz';
import type { ClientDto, ClientKind, CreateClientRequest } from '../../types/sprzedaz';

interface ClientFormDialogProps {
  open: boolean;
  editingClient: ClientDto | null;
  onClose: () => void;
  onSaved: (saved: ClientDto, usingSampleData: boolean) => void;
}

function buildInitialForm(editingClient: ClientDto | null): CreateClientRequest {
  if (!editingClient) {
    return {
      kind: 'Person',
      firstName: '',
      lastName: '',
      companyName: '',
      taxId: '',
      pesel: '',
      email: '',
      phone: '',
    };
  }

  return {
    kind: editingClient.kind,
    firstName: editingClient.firstName ?? '',
    lastName: editingClient.lastName ?? '',
    companyName: editingClient.companyName ?? '',
    taxId: editingClient.taxId ?? '',
    pesel: editingClient.pesel ?? '',
    email: editingClient.email,
    phone: editingClient.phone,
  };
}

export function ClientFormDialog({ open, editingClient, onClose, onSaved }: ClientFormDialogProps) {
  if (!open) return null;

  return (
    <ClientFormDialogContent
      key={editingClient?.id ?? 'new'}
      editingClient={editingClient}
      onClose={onClose}
      onSaved={onSaved}
    />
  );
}

function ClientFormDialogContent({
  editingClient,
  onClose,
  onSaved,
}: Omit<ClientFormDialogProps, 'open'>) {
  const [form, setForm] = useState<CreateClientRequest>(() => buildInitialForm(editingClient));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validate = (): string | null => {
    if (form.kind === 'Person') {
      if (!form.firstName?.trim() || !form.lastName?.trim()) {
        return 'Dla osoby fizycznej podaj imię i nazwisko.';
      }
    } else {
      if (!form.companyName?.trim() || !form.taxId?.trim()) {
        return 'Dla firmy podaj nazwę firmy i NIP.';
      }
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return 'Podaj poprawny adres e-mail.';
    }

    if (form.phone.trim().length < 7) {
      return 'Podaj poprawny numer telefonu.';
    }

    return null;
  };

  const handleSubmit = async () => {
    const localError = validate();
    if (localError) {
      setError(localError);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const payload: CreateClientRequest = {
        kind: form.kind,
        firstName: form.kind === 'Person' ? form.firstName?.trim() || null : null,
        lastName: form.kind === 'Person' ? form.lastName?.trim() || null : null,
        pesel: form.kind === 'Person' ? form.pesel?.trim() || null : null,
        companyName: form.kind === 'Company' ? form.companyName?.trim() || null : null,
        taxId: form.kind === 'Company' ? form.taxId?.trim() || null : null,
        email: form.email.trim(),
        phone: form.phone.trim(),
      };

      const result = editingClient
        ? await updateClient(editingClient.id, payload)
        : await createClient(payload);

      onSaved(result.data, result.usingSampleData);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się zapisać klienta.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{editingClient ? 'Edytuj klienta' : 'Nowy klient'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}

          <TextField
            select
            label="Typ klienta"
            value={form.kind}
            onChange={(e) => setForm((prev) => ({ ...prev, kind: e.target.value as ClientKind }))}
            fullWidth
          >
            <MenuItem value="Person">Osoba fizyczna</MenuItem>
            <MenuItem value="Company">Firma</MenuItem>
          </TextField>

          {form.kind === 'Person' ? (
            <>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  label="Imię *"
                  value={form.firstName ?? ''}
                  onChange={(e) => setForm((prev) => ({ ...prev, firstName: e.target.value }))}
                  fullWidth
                />
                <TextField
                  label="Nazwisko *"
                  value={form.lastName ?? ''}
                  onChange={(e) => setForm((prev) => ({ ...prev, lastName: e.target.value }))}
                  fullWidth
                />
              </Stack>
              <TextField
                label="PESEL"
                value={form.pesel ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, pesel: e.target.value }))}
                fullWidth
              />
            </>
          ) : (
            <>
              <TextField
                label="Nazwa firmy *"
                value={form.companyName ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, companyName: e.target.value }))}
                fullWidth
              />
              <TextField
                label="NIP *"
                value={form.taxId ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, taxId: e.target.value }))}
                fullWidth
              />
            </>
          )}

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              label="E-mail *"
              type="email"
              value={form.email}
              onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
              fullWidth
            />
            <TextField
              label="Telefon *"
              value={form.phone}
              onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
              fullWidth
            />
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={submitting}>
          Anuluj
        </Button>
        <Button variant="contained" onClick={handleSubmit} disabled={submitting}>
          {submitting ? 'Zapisywanie...' : 'Zapisz'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
