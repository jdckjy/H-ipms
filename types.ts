
export enum AppView {
  DASHBOARD = 'DASHBOARD',
  STRATEGY = 'STRATEGY',
  SAFETY_ASSET = 'SAFETY_ASSET',
  LEASING_INVEST = 'LEASING_INVEST',
  KPI_DETAIL = 'KPI_DETAIL'
}

export type OrgPart = 'FutureGrowth' | 'AssetEfficiency' | 'FieldResponse';

export interface Task {
  id: string;
  title: string;
  owner: string;
  progress: number;
  status: 'on-track' | 'at-risk' | 'delayed';
  category: 'Safety' | 'Active' | 'Value' | 'Expand';
  policyAlignment?: number;
  evidenceStatus?: 'verified' | 'pending' | 'missing';
  budgetExecution?: number;
}

export interface MonthlyPerformance {
  month: number; // 1 to 12
  plan: number;
  actual: number;
}

export interface UnitTaskKPI {
  id: string;
  part: OrgPart;
  category: string;
  subCategory: string;
  taskName: string;
  kpiName: string;
  formula: string;
  cycle: '월' | '분기' | '발생 시';
  manager: string;
  target: number; // Derived or Base Target
  actual: number; // Derived or Base Actual
  unit: string;
  monthlyData: MonthlyPerformance[]; // 12개월 데이터
}

export interface LeasingUnit {
  id: string;
  floor: number;
  unitName: string;
  usage: string;
  sector: 'Medical' | 'Retail' | 'Office' | 'Research' | 'Education' | 'Other';
  area: number;
  tenantName: string;
  isLeased: boolean;
  status: 'Occupied' | 'Vacant' | 'Separate' | 'NonLeasable'; 
  leaseStart?: string;
  leaseEnd?: string;
  x: number; 
  y: number;
  width: number;
  height: number;
}

export interface Facility {
  id: string;
  name: string;
  location: string;
  lastInspectionDate: string;
  cycleMonths: number;
  category: 'Fire' | 'Electrical' | 'Elevator' | 'Structure' | 'Environmental';
  coordinates: { x: number; y: number };
  lat: number;
  lng: number;
}

/**
 * InspectionItem extends Facility with derived inspection status fields
 */
export interface InspectionItem extends Facility {
  dDay: number;
  nextInspectionDate: string;
  status: 'Safe' | 'Warning' | 'Urgent' | 'Overdue';
}

export interface RiskEvent {
  id: string;
  location: string;
  type: string;
  discoveryTime: string;
  resolveTime?: string;
  status: 'Open' | 'Resolved';
  intensity: number; 
  coordinates: { x: number; y: number };
  lat: number;
  lng: number;
  activityType: 'Preventive' | 'Reactive';
}
