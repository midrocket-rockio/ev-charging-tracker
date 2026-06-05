// Ad Performance Tracking — tracks impressions, clicks, and rewards
// Uses Zustand + MMKV for persistence

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { MMKV } from 'react-native-mmkv';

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

export type AdEventType =
  | 'banner_impression'
  | 'banner_click'
  | 'interstitial_impression'
  | 'interstitial_click'
  | 'interstitial_complete'
  | 'rewarded_impression'
  | 'rewarded_reward_granted'
  | 'rewarded_reward_denied'
  | 'banner_load_success'
  | 'banner_load_failure'
  | 'interstitial_load_success'
  | 'interstitial_load_failure'
  | 'rewarded_load_success'
  | 'rewarded_load_failure';

export interface AdEvent {
  id: string;
  type: AdEventType;
  timestamp: number; // epoch ms
  metadata?: Record<string, unknown>;
}

export interface AdPerformanceState {
  // Event log
  events: AdEvent[];

  // Daily counters
  dailyImpressions: Record<string, number>;
  dailyClicks: Record<string, number>;
  dailyRewards: Record<string, number>;

  // Lifetime totals
  totalBannerImpressions: number;
  totalBannerClicks: number;
  totalInterstitialImpressions: number;
  totalInterstitialClicks: number;
  totalInterstitialCompletes: number;
  totalRewardedImpressions: number;
  totalRewardsGranted: number;
  totalRewardsDenied: number;

  // Track last rewarded ad time to prevent spam
  lastRewardedAdTime: number;

  // Actions
  trackEvent: (type: AdEventType, metadata?: Record<string, unknown>) => void;
  getClickThroughRate: () => number; // clicks / impressions as percentage
  getRewardRate: () => number; // rewards granted / impressions as percentage
  getDailyStats: (days: number) => { impressions: number; clicks: number; rewards: number };
  getEventsSince: (sinceMs: number) => AdEvent[];
  clearEvents: () => void;
  resetTotals: () => void;
}

export const useAdPerformanceStore = create<AdPerformanceState>()(
  persist(
    (set, get) => ({
      events: [],
      dailyImpressions: {},
      dailyClicks: {},
      dailyRewards: {},
      totalBannerImpressions: 0,
      totalBannerClicks: 0,
      totalInterstitialImpressions: 0,
      totalInterstitialClicks: 0,
      totalInterstitialCompletes: 0,
      totalRewardedImpressions: 0,
      totalRewardsGranted: 0,
      totalRewardsDenied: 0,
      lastRewardedAdTime: 0,

      trackEvent: (type: AdEventType, metadata?: Record<string, unknown>) => {
        const event: AdEvent = {
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          type,
          timestamp: Date.now(),
          metadata,
        };

        const state = get();
        const today = new Date().toISOString().split('T')[0];

        set((s) => {
          const updatedEvents = [event, ...s.events].slice(0, 1000); // Keep last 1000 events

          // Update daily counters
          const dailyImpressions = { ...s.dailyImpressions };
          const dailyClicks = { ...s.dailyClicks };
          const dailyRewards = { ...s.dailyRewards };

          if (
            type.includes('impression') ||
            type.includes('load_success')
          ) {
            dailyImpressions[today] = (dailyImpressions[today] || 0) + 1;
          }
          if (type.includes('click')) {
            dailyClicks[today] = (dailyClicks[today] || 0) + 1;
          }
          if (type === 'rewarded_reward_granted') {
            dailyRewards[today] = (dailyRewards[today] || 0) + 1;
          }

          // Update lifetime totals
          let totalBannerImpressions = s.totalBannerImpressions;
          let totalBannerClicks = s.totalBannerClicks;
          let totalInterstitialImpressions = s.totalInterstitialImpressions;
          let totalInterstitialClicks = s.totalInterstitialClicks;
          let totalInterstitialCompletes = s.totalInterstitialCompletes;
          let totalRewardedImpressions = s.totalRewardedImpressions;
          let totalRewardsGranted = s.totalRewardsGranted;
          let totalRewardsDenied = s.totalRewardsDenied;
          let lastRewardedAdTime = s.lastRewardedAdTime;

          switch (type) {
            case 'banner_impression':
            case 'banner_load_success':
              totalBannerImpressions += 1;
              break;
            case 'banner_click':
              totalBannerClicks += 1;
              break;
            case 'interstitial_impression':
            case 'interstitial_load_success':
              totalInterstitialImpressions += 1;
              break;
            case 'interstitial_click':
              totalInterstitialClicks += 1;
              break;
            case 'interstitial_complete':
              totalInterstitialCompletes += 1;
              break;
            case 'rewarded_impression':
            case 'rewarded_load_success':
              totalRewardedImpressions += 1;
              break;
            case 'rewarded_reward_granted':
              totalRewardsGranted += 1;
              lastRewardedAdTime = Date.now();
              break;
            case 'rewarded_reward_denied':
              totalRewardsDenied += 1;
              break;
          }

          return {
            events: updatedEvents,
            dailyImpressions,
            dailyClicks,
            dailyRewards,
            totalBannerImpressions,
            totalBannerClicks,
            totalInterstitialImpressions,
            totalInterstitialClicks,
            totalInterstitialCompletes,
            totalRewardedImpressions,
            totalRewardsGranted,
            totalRewardsDenied,
            lastRewardedAdTime,
          };
        });
      },

      getClickThroughRate: () => {
        const state = get();
        const totalImpressions =
          state.totalBannerImpressions +
          state.totalInterstitialImpressions +
          state.totalRewardedImpressions;
        const totalClicks =
          state.totalBannerClicks + state.totalInterstitialClicks;
        return totalImpressions > 0
          ? (totalClicks / totalImpressions) * 100
          : 0;
      },

      getRewardRate: () => {
        const state = get();
        return state.totalRewardedImpressions > 0
          ? (state.totalRewardsGranted / state.totalRewardedImpressions) * 100
          : 0;
      },

      getDailyStats: (days: number) => {
        const state = get();
        let impressions = 0;
        let clicks = 0;
        let rewards = 0;

        const today = new Date();
        for (let i = 0; i < days; i++) {
          const d = new Date(today);
          d.setDate(d.getDate() - i);
          const key = d.toISOString().split('T')[0];
          impressions += state.dailyImpressions[key] || 0;
          clicks += state.dailyClicks[key] || 0;
          rewards += state.dailyRewards[key] || 0;
        }

        return { impressions, clicks, rewards };
      },

      getEventsSince: (sinceMs: number) => {
        return get().events.filter((e) => e.timestamp >= sinceMs);
      },

      clearEvents: () => {
        set({ events: [] });
      },

      resetTotals: () => {
        set({
          dailyImpressions: {},
          dailyClicks: {},
          dailyRewards: {},
          totalBannerImpressions: 0,
          totalBannerClicks: 0,
          totalInterstitialImpressions: 0,
          totalInterstitialClicks: 0,
          totalInterstitialCompletes: 0,
          totalRewardedImpressions: 0,
          totalRewardsGranted: 0,
          totalRewardsDenied: 0,
          lastRewardedAdTime: 0,
        });
      },
    }),
    {
      name: 'ad-performance-storage',
      storage: createJSONStorage(() => mmkvStorage()),
    }
  )
);
