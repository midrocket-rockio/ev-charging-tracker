// AdMob Configuration - Test Ad Unit IDs
// Replace with your production ad unit IDs before release

export const ADMOB_CONFIG = {
  // Test banner ad unit ID (AdMob test ads)
  BANNER_AD_UNIT_ID: 'ca-app-pub-3940256099942544/6300978111',

  // Test interstitial ad unit ID (AdMob test ads)
  INTERSTITIAL_AD_UNIT_ID: 'ca-app-pub-3940256099942544/1033173712',

  // Test rewarded ad unit ID (AdMob test ads)
  REWARDED_AD_UNIT_ID: 'ca-app-pub-3940256099942544/5224354917',

  // Whether to use test ads (true = test mode, false = production)
  IS_TEST_MODE: true,

  // Number of screen views before showing an interstitial ad
  INTERSTITIAL_FREQUENCY: 3,
};

export type AdUnitType = 'banner' | 'interstitial' | 'rewarded';

export function getAdUnitId(type: AdUnitType): string {
  switch (type) {
    case 'banner':
      return ADMOB_CONFIG.BANNER_AD_UNIT_ID;
    case 'interstitial':
      return ADMOB_CONFIG.INTERSTITIAL_AD_UNIT_ID;
    case 'rewarded':
      return ADMOB_CONFIG.REWARDED_AD_UNIT_ID;
    default:
      return ADMOB_CONFIG.BANNER_AD_UNIT_ID;
  }
}
