export interface Customer {
  id: string;
  name: string;
  defaultQuantity: number;
  defaultRate: number;
}

export interface MilkEntry {
  id: string;
  customerId: string;
  date: string; // ISO string for date
  quantity: number;
  rate: number;
  total: number;
}
