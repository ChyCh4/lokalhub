import { apiRequest } from './client';

export type Option = { id: number; label: string };
export type Options = { canEdit: boolean; clients: Option[]; units: Option[] };
export type ContractInput = {
  number: string; clientId: number; unitId: number; startDate: string; endDate: string;
  rent: number; deposit: number; paymentDay: number;
};
export type Contract = ContractInput & {
  id: number; client: string; unit: string; overdue: boolean;
  status: 'Active' | 'Ended' | 'Terminated'; daysLeft: number | null;
};

const path = '/api/rental-contracts';
export const demo = import.meta.env.DEV && import.meta.env.VITE_RENTAL_DEMO === 'true';
const date = (offset: number) => new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);
const days = (end: string) => (Date.parse(end) - Date.parse(date(0))) / 86400000;

const options: Options = {
  canEdit: true,
  units: [{ id: 1, label: 'Parkowa · A.1.01' }, { id: 2, label: 'Parkowa · A.2.04' },
    { id: 3, label: 'Parkowa · B.3.12' }],
  clients: [{ id: 1, label: 'Anna Nowak' }, { id: 2, label: 'Jan Kowalski' }],
};
function sample(input: ContractInput, id: number): Contract {
  return { ...input, id, status: 'Active', overdue: false, daysLeft: days(input.endDate),
    unit: options.units.find(x => x.id === input.unitId)!.label,
    client: options.clients.find(x => x.id === input.clientId)!.label };
}
let rows: Contract[] = demo ? [30, 95].map((n, i) => ({
  ...sample({ number: 'N/0' + (i + 1), clientId: i + 1, unitId: i + 1, startDate: date(-270),
    endDate: date(n), rent: 2800 + 500 * i, deposit: 3000, paymentDay: 10 }, i + 1),
  overdue: i === 1,
})) : [];

export async function loadRentals(signal: AbortSignal): Promise<[Contract[], Options]> {
  if (!demo) return Promise.all([apiRequest<Contract[]>(path, { signal }),
    apiRequest<Options>(path + '/options', { signal })]);
  return [rows, { ...options, units: options.units.filter(u => !rows.some(r => r.unitId === u.id && r.status === 'Active')) }];
}

export async function saveRental(input: ContractInput, current?: Contract) {
  if (!demo) {
    const body = current ? { expectedEndDate: current.endDate, endDate: input.endDate, rent: input.rent } : input;
    return apiRequest<number>(current ? path + '/' + current.id + '/extend' : path,
      { method: 'POST', body: JSON.stringify(body) });
  }
  if (!current && rows.some(r => r.number.toLowerCase() === input.number.toLowerCase()))
    throw new Error('Numer umowy jest już zajęty.');
  if (current) {
    rows = rows.map(r => r.id === current.id
      ? { ...r, endDate: input.endDate, rent: input.rent, daysLeft: days(input.endDate) } : r);
    return current.id;
  }
  const created = sample(input, rows.length + 1);
  rows = [...rows, created];
  return created.id;
}

export type Tenant = {
  contracts: Contract[];
  charges: { id: number; period: string; number: string; total: number; dueDate: string; status: string }[];
  tickets: { id: number; title: string; status: string }[];
};

export async function fetchTenant(clientId: number, signal: AbortSignal): Promise<Tenant> {
  if (!demo) return apiRequest<Tenant>(path + '/tenants/' + clientId, { signal });
  return { contracts: rows.filter(c => c.clientId === clientId), charges: [], tickets: [] };
}

export async function endRental(contract: Contract) {
  if (!demo) return apiRequest<number>(path + '/' + contract.id + '/end', {
    method: 'POST', body: JSON.stringify({ expectedEndDate: contract.endDate }),
  });
  rows = rows.map(r => r.id === contract.id ? { ...r, status: 'Ended', daysLeft: null } : r);
  return contract.id;
}
