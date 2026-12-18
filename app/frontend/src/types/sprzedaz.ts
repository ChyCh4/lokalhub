export type ClientKind = 'Person' | 'Company';

export type UnitStatus = 'Available' | 'Reserved' | 'Sold' | 'Rented' | 'Withdrawn';

export type ReservationStatus = 'Active' | 'Expired' | 'Cancelled' | 'Completed';

export type SaleContractKind = 'Reservation' | 'Developer' | 'Preliminary';

export type RentalContractStatus = 'Active' | 'Ended' | 'Terminated';

export interface ClientDto {
  id: number;
  kind: ClientKind;
  firstName: string | null;
  lastName: string | null;
  companyName: string | null;
  taxId: string | null;
  pesel: string | null;
  email: string;
  phone: string;
}

export interface ClientReservationSummaryDto {
  id: number;
  unitId: number;
  unitNumber: string;
  createdAt: string;
  validUntil: string;
  fee: number;
  status: ReservationStatus;
}

export interface ClientSaleContractSummaryDto {
  id: number;
  unitId: number;
  unitNumber: string;
  number: string;
  kind: SaleContractKind;
  signedAt: string;
  price: number;
}

export interface ClientRentalContractSummaryDto {
  id: number;
  unitId: number;
  unitNumber: string;
  number: string;
  startDate: string;
  endDate: string;
  rent: number;
  status: RentalContractStatus;
}

export interface ClientDetailsDto extends ClientDto {
  reservations: ClientReservationSummaryDto[];
  saleContracts: ClientSaleContractSummaryDto[];
  rentalContracts: ClientRentalContractSummaryDto[];
}

export interface CreateClientRequest {
  kind: ClientKind;
  firstName: string | null;
  lastName: string | null;
  companyName: string | null;
  taxId: string | null;
  pesel: string | null;
  email: string;
  phone: string;
}

export type UpdateClientRequest = CreateClientRequest;

export interface ReservationDto {
  id: number;
  unitId: number;
  unitNumber: string;
  unitStatus: UnitStatus;
  clientId: number;
  clientDisplayName: string;
  salesRepId: string;
  createdAt: string;
  validUntil: string;
  fee: number;
  status: ReservationStatus;
}

export interface CreateReservationRequest {
  unitId: number;
  clientId: number;
  validUntil: string;
  fee: number;
  salesRepId?: string;
}

export interface SalesUnitCard {
  id: number;
  investmentName: string;
  buildingCode: string;
  floorNumber: number;
  number: string;
  area: number;
  rooms: number;
  exposure: string;
  price: number;
  status: UnitStatus;
}
