import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useChargingStore } from '@/stores/chargingStore';
import { CostChart } from '@/components/CostChart';
import { TripTracker } from '@/components/TripTracker';
import { AdBanner } from '@/components/AdBanner';
import { useInterstitial } from '@/hooks/useInterstitial';
import { useRewardedAd } from '@/hooks/useRewardedAd';
import { REWARDED_AD_FEATURES } from '@/services/adConfig';
import { Ionicons } from '@expo/vector-icons';

export default function AnalysisScreen() {
  const sessions = useChargingStore((s) => s.sessions);
  const trips = useChargingStore((s) => s.trips);
  const getCostComparison = useChargingStore((s) => s.getCostComparison);
  const getTotalKwh = useChargingStore((s) => s.getTotalKwh);
  const getTotalCost = useChargingStore((s) => s.getTotalCost);
  const getAvgCostPerKwh = useChargingStore((s) => s.getAvgCostPerKwh);

  const interstitial = useInterstitial();
  const rewardedAd = useRewardedAd();

  const costComp = getCostComparison();

  const thisMonth = sessions.filter((s) => {
    const d = new Date(s.date);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const monthCost = thisMonth.reduce((sum, s) => sum + s.cost, 0);
  const monthKwh = thisMonth.reduce((sum, s) => sum + s.kwh, 0);

  /**
   * Show interstitial ad when viewing analytics.
   */
  const handleShowAnalytics = () => {
    interstitial.show();
  };

  /**
   * Watch rewarded ad to unlock advanced analytics.
   */
  const handleUnlockAdvancedAnalytics = async () => {
    const rewarded = await rewardedAd.show(
      REWARDED_AD_FEATURES.ADVANCED_ANALYTICS
    );
    if (rewarded) {
      Alert.alert(
        'Advanced Analytics Unlocked!',
        'You now have access to detailed charging analytics.'
      );
    }
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* AdMob Banner — Analytics screen */}
      <AdBanner />

      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>📊 Análisis</Text>
          <TouchableOpacity
            style={styles.interstitialBtn}
            onPress={handleShowAnalytics}
          >
            <Ionicons name="expand" size={18} color="#16a34a" />
            <Text style={styles.interstitialBtnText}>Full Screen</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Monthly Summary */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Este Mes</Text>
        <View style={styles.summaryGrid}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{thisMonth.length}</Text>
            <Text style={styles.summaryLabel}>Cargas</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>
              {monthKwh.toFixed(1)}
            </Text>
            <Text style={styles.summaryLabel}>kWh</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>
              {monthCost.toFixed(2)}€
            </Text>
            <Text style={styles.summaryLabel}>Costo</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>
              {getAvgCostPerKwh().toFixed(3)}€
            </Text>
            <Text style={styles.summaryLabel}>€/kWh</Text>
          </View>
        </View>
      </View>

      {/* Rewarded Ad: Unlock Advanced Analytics */}
      <View style={styles.unlockSection}>
        <TouchableOpacity
          style={styles.unlockCard}
          onPress={handleUnlockAdvancedAnalytics}
          disabled={rewardedAd.isLoading}
        >
          <Ionicons name="analytics" size={24} color="#16a34a" />
          <View style={styles.unlockInfo}>
            <Text style={styles.unlockTitle}>Advanced Analytics</Text>
            <Text style={styles.unlockDesc}>
              Watch a video to unlock detailed charging insights
            </Text>
          </View>
          {rewardedAd.isLoading ? (
            <ActivityIndicator color="#16a34a" />
          ) : (
            <Ionicons name="play-circle" size={24} color="#16a34a" />
          )}
        </TouchableOpacity>
      </View>

      {/* Cost Comparison */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>EV vs Gasolina</Text>
        <View style={styles.comparisonCard}>
          <View style={styles.comparisonRow}>
            <Text style={styles.compLabel}>Costo/km EV</Text>
            <Text
              style={[styles.compValue, { color: '#16a34a' }]}
            >
              {costComp.evCostPerKm.toFixed(3)}€/km
            </Text>
          </View>
          <View style={styles.comparisonRow}>
            <Text style={styles.compLabel}>Costo/km Gasolina</Text>
            <Text
              style={[styles.compValue, { color: '#dc2626' }]}
            >
              {costComp.gasCostPerKm.toFixed(3)}€/km
            </Text>
          </View>
          <View
            style={[styles.comparisonRow, styles.savingsRow]}
          >
            <Text style={styles.compLabel}>Ahorro mensual</Text>
            <Text
              style={[
                styles.compValue,
                { color: '#16a34a', fontWeight: '800', fontSize: 18 },
              ]}
            >
              {costComp.monthlySavings.toFixed(0)}€/mes
            </Text>
          </View>
          <View style={styles.comparisonRow}>
            <Text style={styles.compLabel}>Ahorro anual</Text>
            <Text
              style={[styles.compValue, { color: '#16a34a', fontWeight: '700' }]}
            >
              {costComp.annualSavings.toFixed(0)}€/año
            </Text>
          </View>
        </View>
      </View>

      {/* Cost Chart */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Costo por kWh (Histórico)</Text>
        <CostChart sessions={sessions} />
      </View>

      {/* Trip Tracker */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Últimos Viajes</Text>
        {trips.length > 0 ? (
          trips.slice(0, 5).map((trip) => (
            <TripTracker key={trip.id} trip={trip} />
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🚗</Text>
            <Text style={styles.emptyText}>
              No hay viajes registrados
            </Text>
          </View>
        )}
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0FDF4',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#166534',
  },
  interstitialBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F0FDF4',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  interstitialBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#16a34a',
  },
  summaryCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#166534',
    marginBottom: 12,
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#16a34a',
  },
  summaryLabel: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
  section: {
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#166534',
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  comparisonCard: {
    marginHorizontal: 16,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  comparisonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  compLabel: {
    fontSize: 14,
    color: '#666',
  },
  compValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  savingsRow: {
    borderBottomWidth: 0,
    marginTop: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 30,
    marginHorizontal: 16,
  },
  emptyIcon: {
    fontSize: 36,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
  },
  unlockSection: {
    paddingHorizontal: 16,
  },
  unlockCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  unlockInfo: {
    flex: 1,
  },
  unlockTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1F2937',
  },
  unlockDesc: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
});
