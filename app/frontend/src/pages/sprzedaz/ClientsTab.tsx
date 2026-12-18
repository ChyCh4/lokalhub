import { useState } from 'react';
import {
  Box,
  Button,
  Chip,
  IconButton,
  InputAdornment,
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
  Tooltip,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { formatClientName } from '../../api/sprzedaz';
import type { ClientDto, ClientKind } from '../../types/sprzedaz';
import { ClientFormDialog } from './ClientFormDialog';
import { ClientDetailsDialog } from './ClientDetailsDialog';

interface ClientsTabProps {
  clients: ClientDto[];
  search: string;
  kindFilter: ClientKind | '';
  onSearchChange: (value: string) => void;
  onKindFilterChange: (value: ClientKind | '') => void;
  onClientSaved: (usingSampleData: boolean, message: string) => void;
}

export function ClientsTab({
  clients,
  search,
  kindFilter,
  onSearchChange,
  onKindFilterChange,
  onClientSaved,
}: ClientsTabProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<ClientDto | null>(null);
  const [detailsClientId, setDetailsClientId] = useState<number | null>(null);

  const handleOpenCreate = () => {
    setEditingClient(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (client: ClientDto) => {
    setEditingClient(client);
    setFormOpen(true);
  };

  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 2 }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
        >
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ flexGrow: 1 }}>
            <TextField
              size="small"
              placeholder="Szukaj po nazwisku, firmie, PESEL, NIP, e-mailu..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{ minWidth: { sm: 320 } }}
            />
            <TextField
              select
              size="small"
              label="Typ"
              value={kindFilter}
              onChange={(e) => onKindFilterChange(e.target.value as ClientKind | '')}
              sx={{ minWidth: 160 }}
            >
              <MenuItem value="">Wszyscy</MenuItem>
              <MenuItem value="Person">Osoby fizyczne</MenuItem>
              <MenuItem value="Company">Firmy</MenuItem>
            </TextField>
          </Stack>

          <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreate}>
            Dodaj klienta
          </Button>
        </Stack>
      </Paper>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Klient</TableCell>
              <TableCell>Typ</TableCell>
              <TableCell>PESEL / NIP</TableCell>
              <TableCell>E-mail</TableCell>
              <TableCell>Telefon</TableCell>
              <TableCell align="right">Akcje</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {clients.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                  <Typography variant="body2" color="text.secondary">
                    Brak klientów spełniających wybrane kryteria.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              clients.map((client) => (
                <TableRow key={client.id} hover>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {formatClientName(client)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={client.kind === 'Company' ? 'Firma' : 'Osoba fizyczna'}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>{(client.kind === 'Company' ? client.taxId : client.pesel) || '—'}</TableCell>
                  <TableCell>{client.email}</TableCell>
                  <TableCell>{client.phone}</TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: 'inline-flex', gap: 0.5 }}>
                      <Tooltip title="Szczegóły i historia">
                        <IconButton size="small" onClick={() => setDetailsClientId(client.id)}>
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edytuj klienta">
                        <IconButton size="small" onClick={() => handleOpenEdit(client)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <ClientFormDialog
        open={formOpen}
        editingClient={editingClient}
        onClose={() => setFormOpen(false)}
        onSaved={(saved, usingSample) =>
          onClientSaved(
            usingSample,
            editingClient
              ? `Zaktualizowano dane klienta ${formatClientName(saved)}.`
              : `Dodano klienta ${formatClientName(saved)}.`,
          )
        }
      />

      <ClientDetailsDialog
        clientId={detailsClientId}
        onClose={() => setDetailsClientId(null)}
      />
    </Stack>
  );
}
