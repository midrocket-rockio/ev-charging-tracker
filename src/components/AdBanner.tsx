import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  BannerAd,
  BannerAdSize,
  RewardedAd,
  RewardedAdEventType,
} from 'react-native-google-mobile-ads';
import { getAdUnitId, ADMOB_CONFIG } from '@/services/adConfig';
import { IAP_CONFIG } from '@/services/storeConfig';
import { usePremium } from '@/hooks/usePremium';
import { useAdPerformanceStore } from '@/services/adTracking';
import { useRewardedAd } from '@/hooks/useRewardedAd';

interface AdBannerProps {
  /** Override the default banner size */
  size?: BannerAdSize;
  /** Callback when ad loads successfully */
  onAdLoaded?: () => void;
  /** Callback when ad fails to load */
  onAdFailedToLoad?: (error: Error) => void;
  /** Whether to show a fallback placeholder when ad is not available */
  showFallback?: boolean;
}

/**
 * AdBanner component that renders a real AdMob banner ad.
 * Falls back to a placeholder when ads are unavailable.
 */
export function AdBanner({
  size = BannerAdSize.ANCHORED_ADAPTIVE_BANNER,
  onAdLoaded,
  onAdFailedToLoad,
  showFallback = true,
}: AdBannerProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isFailed, setIsFailed] = useState(false);
  const bannerRef = useRef<BannerAd | null>(null);
  const trackEvent = useAdPerformanceStore((s) => s.trackEvent);

  const adUnitId = getAdUnitId('banner');

  const handleAdLoaded = useCallback(() => {
    setIsLoaded(true);
    setIsFailed(false);
    trackEvent('banner_load_success');
    onAdLoaded?.();
  }, [onAdLoaded, trackEvent]);

  const handleAdFailedToLoad = useCallback(
    (error: Error) => {
      console.warn('AdMob banner failed to load:', error.message);
      setIsLoaded(false);
      setIsFailed(true);
      trackEvent('banner_load_failure', { error: error.message });
      onAdFailedToLoad?.(error);
    },
    [onAdFailedToLoad, trackEvent]
  );

  // Reset failed state when ad unit changes
  useEffect(() => {
    setIsFailed(false);
  }, [adUnitId]);

  if (isFailed && !showFallback) {
    return null;
  }

  return (
    <View style={styles.container}>
      {isLoaded ? (
        <BannerAd
          ref={bannerRef}
          unitId={adUnitId}
          size={size}
          onAdLoaded={handleAdLoaded}
          onAdFailedToLoad={handleAdFailedToLoad}
          onAdOpened={() => {
            trackEvent('banner_impression');
          }}
          onAdClicked={() => {
            trackEvent('banner_click');
          }}
          onAdClosed={() => {
            // Handle ad closed
          }}
          requestOptions={{
            requestNonPersonalizedAdsOnly: false,
          }}
        />
      ) : (
        <View style={styles.placeholder}>
          <ActivityIndicator size="small" color="#16a34a" />
        </View>
      )}
    </View>
  );
}

/**
 * Interstitial ad manager singleton.
 * Shows interstitial ads after a configured number of screen views.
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
    const adUnitId = getAdUnitId('interstitial');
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

/**
 * PremiumUpgradeModal component integrated with IAP.
 * Allows users to purchase premium features and restore purchases.
 */
export function PremiumUpgradeModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const { isPremium, isLoading, purchasePremium, restorePurchases } =
    usePremium();

  const handlePurchase = useCallback(async () => {
    await purchasePremium();
  }, [purchasePremium]);

  const handleRestore = useCallback(async () => {
    await restorePurchases();
  }, [restorePurchases]);

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Ionicons name="close" size={24} color="#666" />
          </TouchableOpacity>
          <View style={styles.premiumIcon}>
            <Ionicons name="flash" size={48} color="#16a34a" />
          </View>
          <Text style={styles.premiumTitle}>Upgrade to Premium</Text>
          <Text style={styles.premiumDesc}>
            Unlock advanced EV features
          </Text>

          <View style={styles.featureList}>
            {IAP_CONFIG.PREMIUM_FEATURES.map((feature, i) => (
              <View key={i} style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={18} color="#16a34a" />
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
          </View>

          {isPremium ? (
            <View style={styles.purchasedBadge}>
              <Ionicons name="checkmark-circle" size={24} color="#fff" />
              <Text style={styles.purchasedText}>Premium Active</Text>
            </View>
          ) : (
            <>
              <TouchableOpacity
                style={styles.upgradeBtn}
                onPress={handlePurchase}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.upgradeBtnText}>
                    Upgrade — {IAP_CONFIG.PREMIUM_PRICE}
                  </Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity onPress={handleRestore}>
                <Text style={styles.restoreText}>Restore Purchase</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

/**
 * RewardedAdView — Shows a "Watch ad to unlock" button for premium features.
 * Uses the useRewardedAd hook internally.
 */
export function RewardedAdView({
  feature,
  children,
  adLabel,
}: {
  feature: string;
  children: React.ReactNode;
  adLabel?: string;
}) {
  const { show, isLoading, hasEarnedReward, cooldownRemaining } =
    useRewardedAd();

  const handleWatchAd = useCallback(async () => {
    const rewarded = await show(feature as string);
    if (rewarded) {
      Alert.alert('Reward Earned!', 'You have unlocked the feature.');
    }
  }, [show, feature]);

  if (hasEarnedReward) {
    return <>{children}</>;
  }

  return (
    <View style={styles.rewardedContainer}>
      <TouchableOpacity
        style={styles.rewardedBtn}
        onPress={handleWatchAd}
        disabled={isLoading || cooldownRemaining > 0}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : cooldownRemaining > 0 ? (
          <Text style={styles.rewardedBtnText}>
            Wait {Math.ceil(cooldownRemaining / 1000)}s
          </Text>
        ) : (
          <>
            <Ionicons name="play-circle" size={20} color="#fff" />
            <Text style={styles.rewardedBtnText}>
              {adLabel || 'Watch Ad to Unlock'}
            </Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
}

export default AdBanner;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginHorizontal: 0,
    marginBottom: 8,
    marginTop: 8,
  },
  placeholder: {
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0F0F0',
    borderRadius: 8,
    marginHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  adLabel: {
    fontSize: 11,
    color: '#999',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '88%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
  },
  closeBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  premiumIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  premiumTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1F2937',
  },
  premiumDesc: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
    marginBottom: 16,
  },
  featureList: {
    width: '100%',
    marginBottom: 20,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
  },
  featureText: {
    fontSize: 14,
    color: '#374151',
  },
  upgradeBtn: {
    backgroundColor: '#16a34a',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 32,
    width: '100%',
    alignItems: 'center',
  },
  upgradeBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  restoreText: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 8,
    textDecorationLine: 'underline',
  },
  purchasedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#16a34a',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 32,
    width: '100%',
    alignItems: 'center',
  },
  purchasedText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  rewardedContainer: {
    padding: 8,
    alignItems: 'center',
  },
  rewardedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#16a34a',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    minWidth: 200,
    justifyContent: 'center',
  },
  rewardedBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
});
