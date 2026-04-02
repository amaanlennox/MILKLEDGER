export type MilkType = "cow" | "buffalo";

export interface Customer {
  id: string;
  name: string;
  milkTypes: MilkType[];
  cowRate: number;
  buffaloRate: number;
  defaultCowQuantity?: number;
  defaultBuffaloQuantity?: number;
}

export interface MilkEntry {
  id: string;
  customerId: string;
  date: string; // YYYY-MM-DD
  cowQuantity: number;
  cowRate: number;
  buffaloQuantity: number;
  buffaloRate: number;
  total: number;
}
