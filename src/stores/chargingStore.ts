import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { MMKV } from 'react-native-mmkv';
import type {
  ChargeSession,
  Trip,
  MaintenanceAlert,
  AppSettings,
  SavingsProjection,
} from '@/types';
import { calculateCostComparison, calculateMonthlyProjection } from '@/services/costCalculator';

const storage = new MMKV();

function mmkvStorage() {
  return {
    getItem: (name: string): string | null => {
      const value = storage.getString(name);
      return value ?? null;
    },
    setItem: (name: string, value: string): void => {
      storage.set(name, value);
    },
    removeItem: (name: string): void => {
      storage.delete(name);
    },
  };
}

interface ChargingState {
  // Charge sessions
  sessions: ChargeSession[];
  addSession: (session: Omit<ChargeSession, 'id'>) => void;
  removeSession: (id: string) => void;
  updateSession: (id: string, updates: Partial<ChargeSession>) => void;

  // Trips
  trips: Trip[];
  addTrip: (trip: Omit<Trip, 'id'>) => void;
  removeTrip: (id: string) => void;

  // Maintenance alerts
  alerts: MaintenanceAlert[];
  addAlert: (alert: Omit<MaintenanceAlert, 'id'>) => void;
  resolveAlert: (id: string) => void;
  checkMaintenanceAlerts: () => void;

  // Settings
  settings: AppSettings;
  updateSettings: (updates: Partial<AppSettings>) => void;

  // Derived data
  getSessionsByMonth: (year: number, month: number) => ChargeSession[];
  getCostComparison: () => ReturnType<typeof calculateCostComparison>;
  getMonthlyProjection: () => SavingsProjection[];
  getTotalKwh: () => number;
  getTotalCost: () => number;
  getAvgCostPerKwh: () => number;
}

const defaultSettings: AppSettings = {
  evEfficiency: 18, // kWh per 100km
  gasKmPerLiter: 12,
  gasPricePerLiter: 1.6,
  monthlyKm: 1500,
  maintenanceChargeInterval: 30,
  currency: '€',
};

export const useChargingStore = create<ChargingState>()(
  persist(
    (set, get) => ({
      sessions: [],
      trips: [],
      alerts: [],
      settings: defaultSettings,

      addSession: (session) => {
        const newSession: ChargeSession = {
          ...session,
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        };
        set((state) => ({
          sessions: [newSession, ...state.sessions],
        }));
        get().checkMaintenanceAlerts();
      },

      removeSession: (id) => {
        set((state) => ({
          sessions: state.sessions.filter((s) => s.id !== id),
        }));
      },

      updateSession: (id, updates) => {
        set((state) => ({
          sessions: state.sessions.map((s) =>
            s.id === id ? { ...s, ...updates } : s
          ),
        }));
      },

      addTrip: (trip) => {
        const newTrip: Trip = {
          ...trip,
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        };
        set((state) => ({
          trips: [newTrip, ...state.trips],
        }));
      },

      removeTrip: (id) => {
        set((state) => ({
          trips: state.trips.filter((t) => t.id !== id),
        }));
      },

      addAlert: (alert) => {
        const newAlert: MaintenanceAlert = {
          ...alert,
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        };
        set((state) => ({
          alerts: [...state.alerts, newAlert],
        }));
      },

      resolveAlert: (id) => {
        set((state) => ({
          alerts: state.alerts.map((a) =>
            a.id === id ? { ...a, isResolved: true } : a
          ),
        }));
      },

      checkMaintenanceAlerts: () => {
        const { sessions, alerts, settings } = get();
        const totalCharges = sessions.length;
        const interval = settings.maintenanceChargeInterval;

        if (interval > 0 && totalCharges > 0) {
          const chargesUntilNext = interval - (totalCharges % interval);
          if (chargesUntilNext > 0 && chargesUntilNext <= 3) {
            // Check if we already have an active alert for this interval
            const existingAlert = alerts.find(
              (a) =>
                a.chargeInterval === interval &&
                a.nextChargeNumber === chargesUntilNext &&
                !a.isResolved
            );
            if (!existingAlert) {
              const newAlert: Omit<MaintenanceAlert, 'id'> = {
                title: '⚙️ Mantenimiento próximo',
                description: `Tu próximo mantenimiento está en ${chargesUntilNext} carga(s). Revisa neumáticos, frenos y estado general del vehículo.`,
                chargeInterval: interval,
                nextChargeNumber: chargesUntilNext,
                isResolved: false,
                createdAt: new Date().toISOString(),
              };
              set((state) => ({
                alerts: [...state.alerts, newAlert as MaintenanceAlert],
              }));
            }
          }
        }
      },

      updateSettings: (updates) => {
        set((state) => ({
          settings: { ...state.settings, ...updates },
        }));
      },

      getSessionsByMonth: (year, month) => {
        const { sessions } = get();
        return sessions.filter((s) => {
          const d = new Date(s.date);
          return d.getFullYear() === year && d.getMonth() === month - 1;
        });
      },

      getCostComparison: () => {
        const { sessions, settings } = get();
        return calculateCostComparison(sessions, settings);
      },

      getMonthlyProjection: () => {
        const { sessions, settings } = get();
        return calculateMonthlyProjection(sessions, settings);
      },

      getTotalKwh: () => {
        return get().sessions.reduce((sum, s) => sum + s.kwh, 0);
      },

      getTotalCost: () => {
        return get().sessions.reduce((sum, s) => sum + s.cost, 0);
      },

      getAvgCostPerKwh: () => {
        const total = get();
        const totalKwh = total.getTotalKwh();
        const totalCost = total.getTotalCost();
        return totalKwh > 0 ? totalCost / totalKwh : 0;
      },
    }),
    {
      name: 'ev-charging-storage',
      storage: createJSONStorage(() => mmkvStorage()),
    }
  )
);
