// AdMob Configuration — Test Ad Unit IDs for development, production IDs ready
// Replace with your production ad unit IDs before release

export const ADMOB_CONFIG = {
  // ─── Test Ad Unit IDs (AdMob test ads) ───
  // These are Google's official test IDs — safe to use in development
  TEST: {
    BANNER_AD_UNIT_ID: 'ca-app-pub-3940256099942544/6300978111',
    INTERSTITIAL_AD_UNIT_ID: 'ca-app-pub-3940256099942544/1033173712',
    REWARDED_AD_UNIT_ID: 'ca-app-pub-3940256099942544/5224354917',
  },

  // ─── Production Ad Unit IDs ───
  // TODO: Replace with your real AdMob ad unit IDs before production release
  PRODUCTION: {
    BANNER_AD_UNIT_ID: 'ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY',   // ← Replace
    INTERSTITIAL_AD_UNIT_ID: 'ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY', // ← Replace
    REWARDED_AD_UNIT_ID: 'ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY',   // ← Replace
  },

  // Whether to use test ads (true = test mode, false = production)
  IS_TEST_MODE: true,

  // Number of screen views before showing an interstitial ad
  INTERSTITIAL_FREQUENCY: 3,

  // Minimum time (ms) between interstitial ad shows
  INTERSTITIAL_COOLDOWN_MS: 60_000,

  // Rewarded ad cooldown (ms) — prevent spamming rewarded ads
  REWARDED_COOLDOWN_MS: 30_000,
};

export type AdUnitType = 'banner' | 'interstitial' | 'rewarded';

/**
 * Returns the correct ad unit ID based on test/production mode.
 */
export function getAdUnitId(type: AdUnitType): string {
  const ids = ADMOB_CONFIG.IS_TEST_MODE ? ADMOB_CONFIG.TEST : ADMOB_CONFIG.PRODUCTION;
  switch (type) {
    case 'banner':
      return ids.BANNER_AD_UNIT_ID;
    case 'interstitial':
      return ids.INTERSTITIAL_AD_UNIT_ID;
    case 'rewarded':
      return ids.REWARDED_AD_UNIT_ID;
    default:
      return ids.BANNER_AD_UNIT_ID;
  }
}

/**
 * Returns the banner ad unit ID specifically.
 */
export function getBannerAdUnitId(): string {
  return getAdUnitId('banner');
}

/**
 * Returns the interstitial ad unit ID specifically.
 */
export function getInterstitialAdUnitId(): string {
  return getAdUnitId('interstitial');
}

/**
 * Returns the rewarded ad unit ID specifically.
 */
export function getRewardedAdUnitId(): string {
  return getAdUnitId('rewarded');
}

/**
 * Premium features that can be unlocked via rewarded ads.
 */
export const REWARDED_AD_FEATURES = {
  EXPORT_DATA: 'export_data',
  CUSTOM_ALERTS: 'custom_alerts',
  ADVANCED_ANALYTICS: 'advanced_analytics',
  REMOVE_BANNER_ADS: 'remove_banner_ads',
} as const;

export type RewardedAdFeature = (typeof REWARDED_AD_FEATURES)[keyof typeof REWARDED_AD_FEATURES];
