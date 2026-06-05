// Rewarded Video Ad Hook — Optional video ads to unlock premium features
// Features: export data, custom alerts, advanced analytics, remove banner ads

import { useState, useCallback } from 'react';
import { Alert } from 'react-native';
import {
  RewardedAd,
  RewardedAdEventType,
} from 'react-native-google-mobile-ads';
import {
  getRewardedAdUnitId,
  REWARDED_AD_FEATURES,
  type RewardedAdFeature,
  ADMOB_CONFIG,
} from '@/services/adConfig';
import { useAdPerformanceStore } from '@/services/adTracking';

export interface UseRewardedAdReturn {
  /** Show the rewarded video ad */
  show: (feature?: RewardedAdFeature) => Promise<boolean>;
  /** Whether the ad is currently loading */
  isLoading: boolean;
  /** Whether the ad is ready to show */
  isReady: boolean;
  /** Whether the user has earned a reward for this ad session */
  hasEarnedReward: boolean;
  /** Get the cooldown remaining in ms (0 if none) */
  cooldownRemaining: number;
}

export function useRewardedAd(): UseRewardedAdReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [hasEarnedReward, setHasEarnedReward] = useState(false);
  const trackEvent = useAdPerformanceStore((s) => s.trackEvent);
  const getLastRewardedAdTime = useAdPerformanceStore((s) => s.lastRewardedAdTime);

  const cooldownRemaining = Math.max(
    0,
    ADMOB_CONFIG.REWARDED_COOLDOWN_MS - (Date.now() - getLastRewardedAdTime())
  );

  const show = useCallback(
    async (feature?: RewardedAdFeature): Promise<boolean> => {
      const now = Date.now();
      const timeSinceLastReward = now - getLastRewardedAdTime();

      if (timeSinceLastReward < ADMOB_CONFIG.REWARDED_COOLDOWN_MS) {
        const remainingSec = Math.ceil(
          (ADMOB_CONFIG.REWARDED_COOLDOWN_MS - timeSinceLastReward) / 1000
        );
        trackEvent('rewarded_reward_denied', {
          reason: 'cooldown',
          remainingSeconds: remainingSec,
        });
        Alert.alert(
          'Please Wait',
          `Please wait ${remainingSec} second(s) before watching another ad.`
        );
        return false;
      }

      const adUnitId = getRewardedAdUnitId();
      setIsLoading(true);
      setHasEarnedReward(false);

      const ad = RewardedAd.createForAdRequest(adUnitId, {
        requestNonPersonalizedAdsOnly: false,
      });

      return new Promise<boolean>((resolve) => {
        let resolved = false;
        let earned = false; // local variable to track reward state
        const safeResolve = (value: boolean) => {
          if (!resolved) {
            resolved = true;
            resolve(value);
          }
        };

        ad.addListener(RewardedAdEventType.AdEventLoaded, () => {
          setIsLoading(false);
          setIsReady(true);
          trackEvent('rewarded_load_success', { feature });
        });

        ad.addListener(RewardedAdEventType.AdEventOpened, () => {
          trackEvent('rewarded_impression', { feature });
        });

        ad.addListener(RewardedAdEventType.AdEventClosed, () => {
          if (!earned) {
            trackEvent('rewarded_reward_denied', { feature });
          }
          safeResolve(earned);
        });

        ad.addListener(RewardedAdEventType.AdEventClicked, () => {
          trackEvent('rewarded_impression', { feature });
        });

        ad.addListener(RewardedAdEventType.AdEventError, (error) => {
          console.warn('Rewarded ad error:', error.message);
          trackEvent('rewarded_load_failure', {
            feature,
            error: error.message,
          });
          setIsLoading(false);
          Alert.alert(
            'Ad Unavailable',
            'The ad is temporarily unavailable. Please try again later.'
          );
          safeResolve(false);
        });

        ad.addListener(
          RewardedAdEventType.AdEventRewarded,
          (reward) => {
            earned = true;
            setHasEarnedReward(true);
            trackEvent('rewarded_reward_granted', {
              feature,
              rewardType: reward.type,
              rewardAmount: reward.amount,
            });
            setIsReady(false);
          }
        );

        ad.load();
        ad.show();
      });
    },
    [hasEarnedReward, getLastRewardedAdTime, trackEvent]
  );

  return {
    show,
    isLoading,
    isReady,
    hasEarnedReward,
    cooldownRemaining,
  };
}

/**
 * Hook that combines premium state + rewarded ad for feature unlocking.
 * If user is not premium, they can watch a rewarded ad to unlock a feature.
 */
export function useRewardedFeatureUnlock(feature: RewardedAdFeature) {
  const { show, isLoading, hasEarnedReward, cooldownRemaining } =
    useRewardedAd();

  const handleUnlock = useCallback(async () => {
    const rewarded = await show(feature);
    if (rewarded) {
      Alert.alert(
        'Feature Unlocked!',
        `You've unlocked ${feature} by watching a video ad.`
      );
    }
  }, [show, feature]);

  return {
    handleUnlock,
    isLoading,
    hasEarnedReward,
    cooldownRemaining,
    isOnCooldown: cooldownRemaining > 0,
  };
}
