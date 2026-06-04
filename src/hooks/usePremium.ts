import { useState, useCallback, useEffect } from 'react';
import { Alert } from 'react-native';
import { IAP_CONFIG, type PremiumFeature } from '@/services/storeConfig';

// Premium features that require purchase
export const PREMIUM_FEATURES: PremiumFeature[] = IAP_CONFIG.PREMIUM_FEATURES;

export interface UsePremiumReturn {
  isPremium: boolean;
  isLoading: boolean;
  purchasePremium: () => Promise<void>;
  restorePurchases: () => Promise<void>;
  isFeatureLocked: (feature: PremiumFeature) => boolean;
}

/**
 * Hook to manage premium subscription state and purchases.
 * In production, this would integrate with expo-in-app-purchases
 * and react-native-iap to check purchase status and process transactions.
 */
export function usePremium(): UsePremiumReturn {
  const [isPremium, setIsPremium] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Check premium status on mount
  useEffect(() => {
    checkPremiumStatus();
  }, []);

  const checkPremiumStatus = useCallback(async () => {
    try {
      setIsLoading(true);
      // TODO: In production, check purchased products via react-native-iap
      // const products = await getPurchasedProducts();
      // const hasPremium = products.some(p => p.productId === IAP_CONFIG.PREMIUM_PRODUCT_ID);
      // setIsPremium(hasPremium);
      setIsPremium(false);
    } catch (error) {
      console.warn('Failed to check premium status:', error);
      setIsPremium(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const purchasePremium = useCallback(async () => {
    try {
      setIsLoading(true);
      // TODO: In production, initiate purchase flow via expo-in-app-purchases
      // const { data } = await requestPurchase(IAP_CONFIG.PREMIUM_PRODUCT_ID);
      // await finishTransaction(data);
      // setIsPremium(true);
      Alert.alert(
        'Premium Upgrade',
        'This is a demo. In production, this will open the app store purchase flow for ' + IAP_CONFIG.PREMIUM_PRICE,
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Purchase failed:', error);
      Alert.alert('Purchase Failed', 'Could not complete purchase. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const restorePurchases = useCallback(async () => {
    try {
      setIsLoading(true);
      // TODO: In production, restore purchases via expo-in-app-purchases
      // const products = await getAvailablePurchases();
      // const hasPremium = products.some(p => p.productId === IAP_CONFIG.PREMIUM_PRODUCT_ID);
      // if (hasPremium) setIsPremium(true);
      Alert.alert(
        'Restore Purchases',
        'Checking for previous purchases...',
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Restore failed:', error);
      Alert.alert('Restore Failed', 'Could not restore purchases. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const isFeatureLocked = useCallback(
    (feature: PremiumFeature): boolean => {
      // If not premium, all features are locked
      if (!isPremium) return true;
      // In production, check specific feature access
      return false;
    },
    [isPremium]
  );

  return {
    isPremium,
    isLoading,
    purchasePremium,
    restorePurchases,
    isFeatureLocked,
  };
}
