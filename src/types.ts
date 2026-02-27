export type EquipmentType = 'Tipper 1' | 'Tipper 2' | 'Excavator' | 'Tractor' | 'Dozer' | 'Vibrator Roller';
export type RentalMode = 'Month' | 'Day' | 'Hour';
export type SiteExpenseCategory = 'Mess Salary' | 'Grocery' | 'Labour Payment' | 'Blasting Hole' | 'Diesel Fuel' | 'Others';

export interface RentalRecord {
  id: number;
  equipment: EquipmentType;
  mode: RentalMode;
  units: number;
  rate: number;
  total: number;
  date: string;
  notes: string;
}

export interface SiteExpenseRecord {
  id: number;
  category: SiteExpenseCategory;
  description: string;
  amount: number;
  date: string;
}

export interface DashboardStats {
  totalRentalSpend: number;
  totalSiteSpend: number;
  totalOverallSpend: number;
  activeMachines: number;
  totalUnits: number;
  avgRate: number;
}
