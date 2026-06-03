import type { ChargeSession, AppSettings, CostComparison, SavingsProjection } from '@/types';

export function calculateCostComparison(
  sessions: ChargeSession[],
  settings: AppSettings
): CostComparison {
  const totalKwh = sessions.reduce((sum, s) => sum + s.kwh, 0);
  const totalCost = sessions.reduce((sum, s) => sum + s.cost, 0);

  // EV cost per km
  const evKmPerMonth = settings.monthlyKm;
  const evCostPerMonth = totalCost > 0 && totalKwh > 0
    ? (totalCost / totalKwh) * (totalKwh / (settings.monthlyKm / 100) * settings.evEfficiency)
    : (settings.evPricePerKwh || (totalCost / totalKwh)) * (settings.monthlyKm / 100) * settings.evEfficiency;

  const evCostPerKm = evKmPerMonth > 0 ? evCostPerMonth / evKmPerMonth : 0;

  // Gas cost per km
  const gasCostPerLiter = settings.gasPricePerLiter;
  const gasKmPerLiter = settings.gasKmPerLiter;
  const gasCostPerKm = gasKmPerLiter > 0 ? gasCostPerLiter / gasKmPerLiter : 0;
  const gasCostPerMonth = gasCostPerKm * evKmPerMonth;

  // Savings
  const monthlySavings = Math.max(0, gasCostPerMonth - evCostPerMonth);
  const annualSavings = monthlySavings * 12;

  // Price per kWh from sessions if available
  const evPricePerKwh = totalKwh > 0 ? totalCost / totalKwh : settings.evPricePerKwh || 0.25;

  return {
    evCostPerKm,
    gasCostPerKm,
    evCostPerMonth,
    gasCostPerMonth,
    monthlySavings,
    annualSavings,
    evKmPerMonth,
    gasKmPerLiter,
    gasPricePerLiter,
    evPricePerKwh,
    evEfficiency: settings.evEfficiency,
  };
}

export function calculateMonthlyProjection(
  sessions: ChargeSession[],
  settings: AppSettings
): SavingsProjection[] {
  const totalKwh = sessions.reduce((sum, s) => sum + s.kwh, 0);
  const totalCost = sessions.reduce((sum, s) => sum + s.cost, 0);
  const evPricePerKwh = totalKwh > 0 ? totalCost / totalKwh : settings.evPricePerKwh || 0.25;

  const evMonthlyCost = (settings.monthlyKm / 100) * settings.evEfficiency * evPricePerKwh;
  const gasMonthlyCost = (settings.monthlyKm / settings.gasKmPerLiter) * settings.gasPricePerLiter;
  const monthlySavings = Math.max(0, gasMonthlyCost - evMonthlyCost);

  const projections: SavingsProjection[] = [];
  let cumulativeSavings = 0;

  const now = new Date();
  const monthNames = [
    'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
    'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'
  ];

  for (let i = 0; i < 12; i++) {
    const monthDate = new Date(now.getFullYear(), now.getMonth() + i, 1);
    cumulativeSavings += monthlySavings;

    projections.push({
      month: `${monthNames[monthDate.getMonth()]} ${monthDate.getFullYear()}`,
      evCost: evMonthlyCost,
      gasCost: gasMonthlyCost,
      savings: monthlySavings,
      cumulativeSavings,
    });
  }

  return projections;
}

export function getCostPerKwhHistory(sessions: ChargeSession[]): Array<{
  date: string;
  costPerKwh: number;
  totalKwh: number;
  totalCost: number;
}> {
  return sessions
    .filter((s) => s.kwh > 0)
    .map((s) => ({
      date: s.date,
      costPerKwh: s.cost / s.kwh,
      totalKwh: s.kwh,
      totalCost: s.cost,
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

export function getMonthlyStats(sessions: ChargeSession[]): Array<{
  month: string;
  totalKwh: number;
  totalCost: number;
  sessions: number;
  avgCostPerKwh: number;
}> {
  const monthMap = new Map<string, ChargeSession[]>();

  sessions.forEach((s) => {
    const d = new Date(s.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (!monthMap.has(key)) {
      monthMap.set(key, []);
    }
    monthMap.get(key)!.push(s);
  });

  const monthNames = [
    'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
    'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'
  ];

  return Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, monthSessions]) => {
      const totalKwh = monthSessions.reduce((sum, s) => sum + s.kwh, 0);
      const totalCost = monthSessions.reduce((sum, s) => sum + s.cost, 0);
      const [year, month] = key.split('-');
      return {
        month: `${monthNames[parseInt(month) - 1]} ${year}`,
        totalKwh,
        totalCost,
        sessions: monthSessions.length,
        avgCostPerKwh: totalKwh > 0 ? totalCost / totalKwh : 0,
      };
    });
}
