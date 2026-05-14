export interface AddressResponse {
  id: string;
  name: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  detail: string;
  isDefault: boolean;
  createdAt?: string;
  updatedAt?: string;
}
