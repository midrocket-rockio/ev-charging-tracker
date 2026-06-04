// In-App Purchase Configuration

export const IAP_CONFIG = {
  // Premium one-time purchase product ID
  PREMIUM_PRODUCT_ID: 'com.midrocket.ev-charging-tracker.premium',

  // Premium price
  PREMIUM_PRICE: '$2.99',

  // Premium features unlocked by purchase
  PREMIUM_FEATURES: [
    'Advanced charging cost analysis',
    'Multiple vehicle support',
    'Route planning with chargers',
    'Export charging data',
  ],
};

export type PremiumFeature = (typeof IAP_CONFIG.PREMIUM_FEATURES)[number];

export interface IAPProduct {
  productId: string;
  type: 'inapp' | 'subs';
  title: string;
  description: string;
  price: string;
  localizedPrice: string;
}

// Fetch products from store (to be called at runtime)
export async function fetchProducts(): Promise<IAPProduct[]> {
  // This will be implemented with react-native-iap at runtime
  // Returns product info from the app store
  return [];
}
