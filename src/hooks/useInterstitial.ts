// Interstitial Ad Hook — Shows full-screen ads on screen transitions
// Uses react-native-google-mobile-ads (RewardedAd as Interstitial)

import { useState, useCallback, useRef, useEffect } from 'react';
import {
  RewardedAd,
  RewardedAdEventType,
} from 'react-native-google-mobile-ads';
import { getInterstitialAdUnitId, ADMOB_CONFIG } from '@/services/adConfig';
import { useAdPerformanceStore } from '@/services/adTracking';

export interface UseInterstitialReturn {
  /** Show the interstitial ad if ready */
  show: () => void;
  /** Whether an ad is currently being loaded */
  isLoading: boolean;
  /** Whether an ad is ready to show */
  isReady: boolean;
  /** Track a screen view — increments counter toward next ad */
  trackView: () => void;
  /** Force load a new ad */
  loadNewAd: () => void;
}

/**
 * Hook-based interstitial ad manager.
 * Shows interstitial ads after a configured number of screen views.
 * Uses React state for proper re-renders.
 */
export function useInterstitial(): UseInterstitialReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [viewCount, setViewCount] = useState(0);
  const adRef = useRef<RewardedAd | null>(null);
  const trackEvent = useAdPerformanceStore((s) => s.trackEvent);

  const loadNewAd = useCallback(() => {
    const now = Date.now();
    const cooldownElapsed =
      now - (adRef.current?._lastShowTime || 0) >=
      ADMOB_CONFIG.INTERSTITIAL_COOLDOWN_MS;

    if (!cooldownElapsed) {
      return;
    }

    setIsLoading(true);
    const adUnitId = getInterstitialAdUnitId();

    const ad = RewardedAd.createForAdRequest(adUnitId, {
      requestNonPersonalizedAdsOnly: false,
    });

    // Store last show time on the ad instance for cooldown tracking
    (ad as unknown as Record<string, number>)._lastShowTime = 0;

    ad.addListener(RewardedAdEventType.AdEventLoaded, () => {
      setIsLoading(false);
      setIsReady(true);
      trackEvent('interstitial_load_success');
    });

    ad.addListener(RewardedAdEventType.AdEventOpened, () => {
      trackEvent('interstitial_impression');
    });

    ad.addListener(RewardedAdEventType.AdEventClosed, () => {
      setViewCount(0);
      setIsReady(false);
    });

    ad.addListener(RewardedAdEventType.AdEventClicked, () => {
      trackEvent('interstitial_click');
    });

    ad.addListener(RewardedAdEventType.AdEventError, (error) => {
      console.warn('Interstitial ad error:', error.message);
      setIsLoading(false);
      setIsReady(false);
      trackEvent('interstitial_load_failure', { error: error.message });
    });

    adRef.current = ad;
    ad.load();
  }, [trackEvent]);

  const show = useCallback(() => {
    if (adRef.current && isReady) {
      adRef.current.show();
      (adRef.current as unknown as Record<string, number>)._lastShowTime =
        Date.now();
    }
  }, [isReady]);

  const trackView = useCallback(() => {
    setViewCount((prev) => {
      const newCount = prev + 1;
      if (
        newCount >= ADMOB_CONFIG.INTERSTITIAL_FREQUENCY &&
        !isReady &&
        !isLoading
      ) {
        loadNewAd();
      }
      return newCount;
    });
  }, [isReady, isLoading, loadNewAd]);

  // Load first ad on mount
  useEffect(() => {
    loadNewAd();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    show,
    isLoading,
    isReady,
    trackView,
    loadNewAd,
  };
}

/**
 * Legacy class-based interstitial ad manager.
 * Kept for backward compatibility with existing code.
 * Prefer useInterstitial() hook for new code.
 */
export class InterstitialAdManager {
  private static instance: InterstitialAdManager | null = null;
  private ad: RewardedAd | null = null;
  private viewCount = 0;
  private isReady = false;
  private isLoading = false;
  private lastShowTime = 0;

  static getInstance(): InterstitialAdManager {
    if (!InterstitialAdManager.instance) {
      InterstitialAdManager.instance = new InterstitialAdManager();
    }
    return InterstitialAdManager.instance;
  }

  showIfReady(): boolean {
    const now = Date.now();
    const cooldownElapsed =
      now - this.lastShowTime >= ADMOB_CONFIG.INTERSTITIAL_COOLDOWN_MS;

    if (this.isReady && cooldownElapsed) {
      this.lastShowTime = now;
      this.isReady = false;
      this.loadNewAd();
      return true;
    }
    return false;
  }

  trackView(): void {
    this.viewCount++;
    if (
      this.viewCount >= ADMOB_CONFIG.INTERSTITIAL_FREQUENCY &&
      !this.isReady &&
      !this.isLoading
    ) {
      this.loadNewAd();
    }
  }

  private loadNewAd(): void {
    this.isLoading = true;
    const adUnitId = getInterstitialAdUnitId();
    const trackEvent = useAdPerformanceStore.getState().trackEvent;

    this.ad = RewardedAd.createForAdRequest(adUnitId, {
      requestNonPersonalizedAdsOnly: false,
    });

    this.ad.addListener(RewardedAdEventType.AdEventLoaded, () => {
      this.isLoading = false;
      this.isReady = true;
      trackEvent('interstitial_load_success');
    });

    this.ad.addListener(RewardedAdEventType.AdEventOpened, () => {
      trackEvent('interstitial_impression');
    });

    this.ad.addListener(RewardedAdEventType.AdEventClosed, () => {
      this.viewCount = 0;
      this.isReady = false;
    });

    this.ad.addListener(RewardedAdEventType.AdEventClicked, () => {
      trackEvent('interstitial_click');
    });

    this.ad.addListener(RewardedAdEventType.AdEventError, (error) => {
      console.warn('Interstitial ad error:', error.message);
      this.isLoading = false;
      this.isReady = false;
      trackEvent('interstitial_load_failure', { error: error.message });
    });

    this.ad.load();
  }

  show(): void {
    if (this.ad && this.isReady) {
      this.ad.show();
    }
  }
}

export function getInterstitialManager(): InterstitialAdManager {
  return InterstitialAdManager.getInstance();
}
