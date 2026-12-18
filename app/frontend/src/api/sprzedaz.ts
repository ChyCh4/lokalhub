import { ApiError, apiRequest } from './client';
import type {
  ClientDetailsDto,
  ClientDto,
  ClientKind,
  CreateClientRequest,
  CreateReservationRequest,
  ReservationDto,
  ReservationStatus,
  SalesUnitCard,
  UpdateClientRequest,
} from '../types/sprzedaz';

export interface SalesDataResult<T> {
  data: T;
  usingSampleData: boolean;
}

// Initial sample data used until backend API + MySQL are running locally.
const sampleUnits: SalesUnitCard[] = [
  {
    id: 1,
    investmentName: 'Osiedle Słoneczne',
    buildingCode: 'A',
    floorNumber: 2,
    number: 'A.2.04',
    area: 54.2,
    rooms: 3,
    exposure: 'Południe / Zachód',
    price: 589000,
    status: 'Available',
  },
  {
    id: 2,
    investmentName: 'Osiedle Słoneczne',
    buildingCode: 'A',
    floorNumber: 2,
    number: 'A.2.05',
    area: 41.8,
    rooms: 2,
    exposure: 'Wschód',
    price: 465000,
    status: 'Reserved',
  },
  {
    id: 3,
    investmentName: 'Osiedle Słoneczne',
    buildingCode: 'B',
    floorNumber: 1,
    number: 'B.1.02',
    area: 68.5,
    rooms: 4,
    exposure: 'Południe',
    price: 735000,
    status: 'Available',
  },
  {
    id: 4,
    investmentName: 'Apartamenty Nadmorskie',
    buildingCode: 'C',
    floorNumber: 3,
    number: 'C.3.01',
    area: 78.0,
    rooms: 4,
    exposure: 'Zachód',
    price: 920000,
    status: 'Sold',
  },
];

const sampleClients: ClientDetailsDto[] = [
  {
    id: 1,
    kind: 'Person',
    firstName: 'Anna',
    lastName: 'Kowalska',
    companyName: null,
    taxId: null,
    pesel: '90041205421',
    email: 'anna.kowalska@example.com',
    phone: '+48 601 222 333',
    reservations: [
      {
        id: 101,
        unitId: 2,
        unitNumber: 'A.2.05',
        createdAt: '2026-12-16T10:15:00Z',
        validUntil: '2026-12-23',
        fee: 5000,
        status: 'Active',
      },
    ],
    saleContracts: [],
    rentalContracts: [],
  },
  {
    id: 2,
    kind: 'Company',
    firstName: null,
    lastName: null,
    companyName: 'Baltic Invest Sp. z o.o.',
    taxId: '5831234567',
    pesel: null,
    email: 'biuro@balticinvest.pl',
    phone: '+48 58 700 10 20',
    reservations: [],
    saleContracts: [
      {
        id: 12,
        unitId: 4,
        unitNumber: 'C.3.01',
        number: 'UM/2026/012',
        kind: 'Developer',
        signedAt: '2026-12-10',
        price: 920000,
      },
    ],
    rentalContracts: [],
  },
  {
    id: 3,
    kind: 'Person',
    firstName: 'Tomasz',
    lastName: 'Zielinski',
    companyName: null,
    taxId: null,
    pesel: '85092011234',
    email: 'tomasz.zielinski@example.com',
    phone: '+48 505 888 999',
    reservations: [
      {
        id: 98,
        unitId: 1,
        unitNumber: 'A.2.04',
        createdAt: '2026-12-01T09:00:00Z',
        validUntil: '2026-12-08',
        fee: 3000,
        status: 'Expired',
      },
    ],
    saleContracts: [],
    rentalContracts: [],
  },
];

const sampleReservations: ReservationDto[] = [
  {
    id: 101,
    unitId: 2,
    unitNumber: 'A.2.05',
    unitStatus: 'Reserved',
    clientId: 1,
    clientDisplayName: 'Anna Kowalska',
    salesRepId: 'demo-jakub',
    createdAt: '2026-12-16T10:15:00Z',
    validUntil: '2026-12-23',
    fee: 5000,
    status: 'Active',
  },
  {
    id: 98,
    unitId: 1,
    unitNumber: 'A.2.04',
    unitStatus: 'Available',
    clientId: 3,
    clientDisplayName: 'Tomasz Zielinski',
    salesRepId: 'demo-jakub',
    createdAt: '2026-12-01T09:00:00Z',
    validUntil: '2026-12-08',
    fee: 3000,
    status: 'Expired',
  },
];

let nextSampleClientId = 4;
let nextSampleReservationId = 102;

function toClientDto(client: ClientDetailsDto): ClientDto {
  return {
    id: client.id,
    kind: client.kind,
    firstName: client.firstName,
    lastName: client.lastName,
    companyName: client.companyName,
    taxId: client.taxId,
    pesel: client.pesel,
    email: client.email,
    phone: client.phone,
  };
}

export function formatClientName(client: Pick<ClientDto, 'kind' | 'firstName' | 'lastName' | 'companyName' | 'email'>): string {
  if (client.kind === 'Company') {
    return client.companyName || client.email;
  }
  return `${client.firstName ?? ''} ${client.lastName ?? ''}`.trim() || client.email;
}

function isNetworkFailure(error: unknown): boolean {
  return error instanceof TypeError;
}

export async function fetchClients(search?: string, kind?: ClientKind | ''): Promise<SalesDataResult<ClientDto[]>> {
  const params = new URLSearchParams();
  if (search?.trim()) params.set('search', search.trim());
  if (kind) params.set('kind', kind);
  const query = params.toString() ? `?${params.toString()}` : '';

  try {
    const data = await apiRequest<ClientDto[]>(`/api/clients${query}`);
    return { data, usingSampleData: false };
  } catch (error) {
    if (!isNetworkFailure(error)) throw error;

    const term = search?.trim().toLowerCase() ?? '';
    const filtered = sampleClients
      .filter((c) => (!kind ? true : c.kind === kind))
      .filter((c) => {
        if (!term) return true;
        return [c.firstName, c.lastName, c.companyName, c.taxId, c.pesel, c.email, c.phone]
          .filter(Boolean)
          .some((val) => val!.toLowerCase().includes(term));
      })
      .map(toClientDto);

    return { data: filtered, usingSampleData: true };
  }
}

export async function fetchClientDetails(id: number): Promise<SalesDataResult<ClientDetailsDto>> {
  try {
    const data = await apiRequest<ClientDetailsDto>(`/api/clients/${id}`);
    return { data, usingSampleData: false };
  } catch (error) {
    if (!isNetworkFailure(error)) throw error;

    const client = sampleClients.find((c) => c.id === id);
    if (!client) {
      throw new ApiError(404, 'Nie znaleziono klienta o podanym identyfikatorze.');
    }

    return {
      data: {
        ...client,
        reservations: [...client.reservations],
        saleContracts: [...client.saleContracts],
        rentalContracts: [...client.rentalContracts],
      },
      usingSampleData: true,
    };
  }
}

export async function createClient(payload: CreateClientRequest): Promise<SalesDataResult<ClientDto>> {
  try {
    const data = await apiRequest<ClientDto>('/api/clients', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return { data, usingSampleData: false };
  } catch (error) {
    if (!isNetworkFailure(error)) throw error;

    validateSampleClientUniqueness(payload, null);
    const created: ClientDetailsDto = {
      id: nextSampleClientId++,
      kind: payload.kind,
      firstName: payload.firstName?.trim() || null,
      lastName: payload.lastName?.trim() || null,
      companyName: payload.companyName?.trim() || null,
      taxId: payload.taxId?.trim() || null,
      pesel: payload.pesel?.trim() || null,
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      reservations: [],
      saleContracts: [],
      rentalContracts: [],
    };
    sampleClients.unshift(created);
    return { data: toClientDto(created), usingSampleData: true };
  }
}

export async function updateClient(id: number, payload: UpdateClientRequest): Promise<SalesDataResult<ClientDto>> {
  try {
    const data = await apiRequest<ClientDto>(`/api/clients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return { data, usingSampleData: false };
  } catch (error) {
    if (!isNetworkFailure(error)) throw error;

    const existing = sampleClients.find((c) => c.id === id);
    if (!existing) {
      throw new ApiError(404, 'Nie znaleziono klienta o podanym identyfikatorze.');
    }

    validateSampleClientUniqueness(payload, id);
    existing.kind = payload.kind;
    existing.firstName = payload.firstName?.trim() || null;
    existing.lastName = payload.lastName?.trim() || null;
    existing.companyName = payload.companyName?.trim() || null;
    existing.taxId = payload.taxId?.trim() || null;
    existing.pesel = payload.pesel?.trim() || null;
    existing.email = payload.email.trim();
    existing.phone = payload.phone.trim();

    return { data: toClientDto(existing), usingSampleData: true };
  }
}

function validateSampleClientUniqueness(payload: CreateClientRequest, excludeId: number | null) {
  if (payload.kind === 'Person' && (!payload.firstName?.trim() || !payload.lastName?.trim())) {
    throw new ApiError(400, 'Dla osoby fizycznej wymagane są imię i nazwisko.');
  }
  if (payload.kind === 'Company' && (!payload.companyName?.trim() || !payload.taxId?.trim())) {
    throw new ApiError(400, 'Dla firmy wymagane są nazwa firmy oraz NIP.');
  }

  const pesel = payload.pesel?.trim();
  if (pesel && sampleClients.some((c) => c.pesel === pesel && c.id !== excludeId)) {
    throw new ApiError(409, 'Klient z podanym numerem PESEL już istnieje.');
  }

  const taxId = payload.taxId?.trim();
  if (taxId && sampleClients.some((c) => c.taxId === taxId && c.id !== excludeId)) {
    throw new ApiError(409, 'Klient z podanym numerem NIP już istnieje.');
  }
}

export async function fetchReservations(status?: ReservationStatus | ''): Promise<SalesDataResult<ReservationDto[]>> {
  const params = new URLSearchParams();
  if (status) params.set('status', status);
  const query = params.toString() ? `?${params.toString()}` : '';

  try {
    const data = await apiRequest<ReservationDto[]>(`/api/reservations${query}`);
    return { data, usingSampleData: false };
  } catch (error) {
    if (!isNetworkFailure(error)) throw error;

    const filtered = sampleReservations
      .filter((r) => (!status ? true : r.status === status))
      .map((r) => ({ ...r }));

    return { data: filtered, usingSampleData: true };
  }
}

export async function createReservation(payload: CreateReservationRequest): Promise<SalesDataResult<ReservationDto>> {
  try {
    const data = await apiRequest<ReservationDto>('/api/reservations', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return { data, usingSampleData: false };
  } catch (error) {
    if (!isNetworkFailure(error)) throw error;

    const unit = sampleUnits.find((u) => u.id === payload.unitId);
    if (!unit) {
      throw new ApiError(404, 'Nie znaleziono wskazanego lokalu.');
    }

    const client = sampleClients.find((c) => c.id === payload.clientId);
    if (!client) {
      throw new ApiError(404, 'Nie znaleziono wskazanego klienta.');
    }

    if (unit.status !== 'Available' || sampleReservations.some((r) => r.unitId === unit.id && r.status === 'Active')) {
      throw new ApiError(
        409,
        `Lokal ${unit.number} jest już zajęty (status: ${unit.status}) i nie można utworzyć drugiej rezerwacji.`,
      );
    }

    const today = new Date().toISOString().slice(0, 10);
    if (payload.validUntil < today) {
      throw new ApiError(400, 'Data ważności rezerwacji nie może być wcześniejsza niż dzisiejsza.');
    }

    unit.status = 'Reserved';
    const created: ReservationDto = {
      id: nextSampleReservationId++,
      unitId: unit.id,
      unitNumber: unit.number,
      unitStatus: 'Reserved',
      clientId: client.id,
      clientDisplayName: formatClientName(client),
      salesRepId: payload.salesRepId ?? 'demo-jakub',
      createdAt: new Date().toISOString(),
      validUntil: payload.validUntil,
      fee: payload.fee,
      status: 'Active',
    };

    sampleReservations.unshift(created);
    client.reservations.unshift({
      id: created.id,
      unitId: unit.id,
      unitNumber: unit.number,
      createdAt: created.createdAt,
      validUntil: created.validUntil,
      fee: created.fee,
      status: 'Active',
    });

    return { data: created, usingSampleData: true };
  }
}

export async function cancelReservation(id: number): Promise<SalesDataResult<ReservationDto>> {
  try {
    const data = await apiRequest<ReservationDto>(`/api/reservations/${id}/cancel`, {
      method: 'POST',
    });
    return { data, usingSampleData: false };
  } catch (error) {
    if (!isNetworkFailure(error)) throw error;

    const reservation = sampleReservations.find((r) => r.id === id);
    if (!reservation) {
      throw new ApiError(404, 'Nie znaleziono rezerwacji o podanym identyfikatorze.');
    }
    if (reservation.status !== 'Active') {
      throw new ApiError(409, 'Anulować można wyłącznie aktywną rezerwację.');
    }

    reservation.status = 'Cancelled';
    reservation.unitStatus = 'Available';

    const unit = sampleUnits.find((u) => u.id === reservation.unitId);
    if (unit && unit.status === 'Reserved') {
      unit.status = 'Available';
    }

    const client = sampleClients.find((c) => c.id === reservation.clientId);
    const clientSummary = client?.reservations.find((r) => r.id === reservation.id);
    if (clientSummary) {
      clientSummary.status = 'Cancelled';
    }

    return { data: { ...reservation }, usingSampleData: true };
  }
}

export function getSampleUnits(): SalesUnitCard[] {
  return sampleUnits.map((u) => ({ ...u }));
}
