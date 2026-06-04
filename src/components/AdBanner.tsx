import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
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

  const adUnitId =
    Platform.OS === 'android'
      ? getAdUnitId('banner')
      : getAdUnitId('banner');

  const handleAdLoaded = useCallback(() => {
    setIsLoaded(true);
    setIsFailed(false);
    onAdLoaded?.();
  }, [onAdLoaded]);

  const handleAdFailedToLoad = useCallback(
    (error: Error) => {
      console.warn('AdMob banner failed to load:', error.message);
      setIsLoaded(false);
      setIsFailed(true);
      onAdFailedToLoad?.(error);
    },
    [onAdFailedToLoad]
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
            // Handle ad opened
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

  static getInstance(): InterstitialAdManager {
    if (!InterstitialAdManager.instance) {
      InterstitialAdManager.instance = new InterstitialAdManager();
    }
    return InterstitialAdManager.instance;
  }

  showIfReady(): boolean {
    if (this.isReady) {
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
      !this.isReady
    ) {
      this.loadNewAd();
    }
  }

  private loadNewAd(): void {
    const adUnitId = getAdUnitId('interstitial');
    this.ad = RewardedAd.createForAdRequest(adUnitId, {
      requestNonPersonalizedAdsOnly: false,
    });

    this.ad.addListener(RewardedAdEventType.AdEventClosed, () => {
      // Reset counter after ad is shown
      this.viewCount = 0;
      this.isReady = false;
    });

    this.ad.addListener(RewardedAdEventType.AdEventOpened, () => {
      this.isReady = false;
    });

    this.ad.load();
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
});
