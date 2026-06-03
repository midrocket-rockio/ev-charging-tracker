import { useCallback } from 'react';
import { useChargingStore } from '@/stores/chargingStore';
import type { ChargeSession, Trip } from '@/types';

export function useCharging() {
  const sessions = useChargingStore((s) => s.sessions);
  const addSession = useChargingStore((s) => s.addSession);
  const removeSession = useChargingStore((s) => s.removeSession);
  const updateSession = useChargingStore((s) => s.updateSession);
  const addTrip = useChargingStore((s) => s.addTrip);
  const removeTrip = useChargingStore((s) => s.removeTrip);
  const settings = useChargingStore((s) => s.settings);
  const updateSettings = useChargingStore((s) => s.updateSettings);
  const getCostComparison = useChargingStore((s) => s.getCostComparison);
  const getMonthlyProjection = useChargingStore((s) => s.getMonthlyProjection);
  const getTotalKwh = useChargingStore((s) => s.getTotalKwh);
  const getTotalCost = useChargingStore((s) => s.getTotalCost);
  const getAvgCostPerKwh = useChargingStore((s) => s.getAvgCostPerKwh);

  const registerCharge = useCallback(
    (session: Omit<ChargeSession, 'id'>) => {
      addSession(session);
    },
    [addSession]
  );

  const registerTrip = useCallback(
    (trip: Omit<Trip, 'id'>) => {
      addTrip(trip);
    },
    [addTrip]
  );

  const recentSessions = sessions.slice(0, 10);

  const formatCost = (amount: number): string => {
    return `${settings.currency}${amount.toFixed(2)}`;
  };

  const formatKwh = (kwh: number): string => {
    return `${kwh.toFixed(1)} kWh`;
  };

  return {
    sessions,
    recentSessions,
    settings,
    registerCharge,
    removeSession,
    updateSession,
    registerTrip,
    removeTrip,
    updateSettings,
    costComparison: getCostComparison(),
    monthlyProjection: getMonthlyProjection(),
    totalKwh: getTotalKwh(),
    totalCost: getTotalCost(),
    avgCostPerKwh: getAvgCostPerKwh(),
    formatCost,
    formatKwh,
  };
}
