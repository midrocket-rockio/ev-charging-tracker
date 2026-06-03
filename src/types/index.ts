export interface ChargeSession {
  id: string;
  date: string;
  kwh: number;
  cost: number;
  station: string;
  location?: string;
  notes?: string;
  chargeLevelFrom: number;
  chargeLevelTo: number;
}

export interface Trip {
  id: string;
  date: string;
  distanceKm: number;
  kwhUsed: number;
  chargeSessionId?: string;
  rangeStart: number;
  rangeEnd: number;
}

export interface CostComparison {
  evCostPerKm: number;
  gasCostPerKm: number;
  evCostPerMonth: number;
  gasCostPerMonth: number;
  monthlySavings: number;
  annualSavings: number;
  evKmPerMonth: number;
  gasKmPerLiter: number;
  gasPricePerLiter: number;
  evPricePerKwh: number;
  evEfficiency: number; // kWh per 100km
}

export interface MaintenanceAlert {
  id: string;
  title: string;
  description: string;
  chargeInterval: number; // every X charges
  nextChargeNumber: number;
  isResolved: boolean;
  createdAt: string;
}

export interface SavingsProjection {
  month: string;
  evCost: number;
  gasCost: number;
  savings: number;
  cumulativeSavings: number;
}

export interface AppSettings {
  evEfficiency: number; // kWh per 100km
  gasKmPerLiter: number;
  gasPricePerLiter: number;
  monthlyKm: number;
  maintenanceChargeInterval: number;
  currency: string;
}
