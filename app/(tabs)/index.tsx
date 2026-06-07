import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useChargingStore } from '@/stores/chargingStore';
import { ChargeCard } from '@/components/ChargeCard';
import { SavingsWidget } from '@/components/SavingsWidget';
import { MaintenanceAlert } from '@/components/MaintenanceAlert';
import {
  AdBanner,
  PremiumUpgradeModal,
  InterstitialAdManager,
} from '@/components/AdBanner';
import { usePremium } from '@/hooks/usePremium';
import { useInterstitial } from '@/hooks/useInterstitial';
import { useRewardedAd } from '@/hooks/useRewardedAd';
import { REWARDED_AD_FEATURES } from '@/services/adConfig';
import { Ionicons } from '@expo/vector-icons';

export default function ChargingScreen() {
  const sessions = useChargingStore((s) => s.sessions);
  const addSession = useChargingStore((s) => s.addSession);
  const alerts = useChargingStore((s) => s.alerts);
  const getTotalKwh = useChargingStore((s) => s.getTotalKwh);
  const getTotalCost = useChargingStore((s) => s.getTotalCost);
  const getCostComparison = useChargingStore((s) => s.getCostComparison);

  const { isPremium, isLoading, purchasePremium, restorePurchases } =
    usePremium();
  const interstitial = useInterstitial();
  const rewardedAd = useRewardedAd();

  const [refreshing, setRefreshing] = React.useState(false);
  const [showUpgrade, setShowUpgrade] = React.useState(false);

  const refresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      // Track view for interstitial ad
      interstitial.trackView();
    }, 500);
  };

  const costComp = getCostComparison();

  const todayStr = new Date().toDateString();
  const todaySessions = sessions.filter(
    (s) => new Date(s.date).toDateString() === todayStr
  );

  /**
   * Add a new charging session — show interstitial ad after logging.
   */
  const handleAddSession = () => {
    // In a real app, this would open a form. Here we demo the ad flow.
    Alert.alert(
      'Add Charging Session',
      'In production, this opens the charging log form. After saving, an interstitial ad will be shown.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Log & Show Ad',
          onPress: async () => {
            // Simulate adding a session
            addSession({
              date: new Date().toISOString(),
              kwh: 35.5,
              cost: 8.5,
              station: 'Demo Station',
              chargeLevelFrom: 20,
              chargeLevelTo: 80,
            });
            // Show interstitial after logging
            setTimeout(() => {
              interstitial.show();
            }, 300);
          },
        },
      ]
    );
  };

  /**
   * Watch rewarded ad to unlock export data feature.
   */
  const handleUnlockExport = async () => {
    const rewarded = await rewardedAd.show(REWARDED_AD_FEATURES.EXPORT_DATA);
    if (rewarded) {
      Alert.alert(
        'Export Unlocked!',
        'You can now export your charging data.'
      );
    }
  };

  /**
   * Watch rewarded ad to unlock custom alerts feature.
   */
  const handleUnlockAlerts = async () => {
    const rewarded = await rewardedAd.show(REWARDED_AD_FEATURES.CUSTOM_ALERTS);
    if (rewarded) {
      Alert.alert(
        'Custom Alerts Unlocked!',
        'You can now set up custom maintenance alerts.'
      );
    }
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={refresh}
          colors={['#16a34a']}
        />
      }
    >
      {/* AdMob Banner — Charging Log screen */}
      <AdBanner />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.title}>⚡ EV Charging Tracker</Text>
            <Text style={styles.subtitle}>
              Registra cada carga y ahorra
            </Text>
          </View>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={handleAddSession}
          >
            <Ionicons name="add" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{sessions.length}</Text>
          <Text style={styles.statLabel}>Cargas</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{getTotalKwh().toFixed(1)}</Text>
          <Text style={styles.statLabel}>kWh Total</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {costComp.evCostPerMonth.toFixed(0)}€
          </Text>
          <Text style={styles.statLabel}>Costo/Mes</Text>
        </View>
      </View>

      {/* Savings Widget */}
      <SavingsWidget
        comparison={costComp}
        monthlySavings={costComp.monthlySavings}
        annualSavings={costComp.annualSavings}
        evCostPerMonth={costComp.evCostPerMonth}
        gasCostPerMonth={costComp.gasCostPerMonth}
        evCostPerKm={costComp.evCostPerKm}
        gasCostPerKm={costComp.gasCostPerKm}
        formatCost={(amount: number) => `${amount.toFixed(2)}€`}
        projections={[]}
      />

      {/* Maintenance Alerts */}
      {alerts
        .filter((a) => !a.isResolved)
        .map((alert) => (
          <MaintenanceAlert key={alert.id} alert={alert} />
        ))}

      {/* Today's Sessions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Hoy</Text>
        {todaySessions.length > 0 ? (
          todaySessions.map((session) => (
            <ChargeCard
              key={session.id}
              session={session}
              formatCost={(amount: number) => `${amount.toFixed(2)}€`}
              formatKwh={(kwh: number) => `${kwh.toFixed(1)} kWh`}
            />
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🔌</Text>
            <Text style={styles.emptyText}>No hay cargas hoy</Text>
          </View>
        )}
      </View>

      {/* Recent Sessions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recientes</Text>
        {sessions.slice(0, 5).map((session) => (
          <ChargeCard
            key={session.id}
            session={session}
            formatCost={(amount: number) => `${amount.toFixed(2)}€`}
            formatKwh={(kwh: number) => `${kwh.toFixed(1)} kWh`}
          />
        ))}
      </View>

      {/* Rewarded Ad Unlock Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🎁 Unlock Premium Features</Text>
        <View style={styles.unlockCard}>
          <View style={styles.unlockItem}>
            <Ionicons name="download" size={22} color="#16a34a" />
            <View style={styles.unlockText}>
              <Text style={styles.unlockTitle}>Export Data</Text>
              <Text style={styles.unlockDesc}>
                Export your charging history as CSV
              </Text>
            </View>
            <TouchableOpacity
              style={styles.unlockBtn}
              onPress={handleUnlockExport}
              disabled={rewardedAd.isLoading}
            >
              {rewardedAd.isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Ionicons name="play-circle" size={22} color="#fff" />
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.unlockItem}>
            <Ionicons name="notifications" size={22} color="#16a34a" />
            <View style={styles.unlockText}>
              <Text style={styles.unlockTitle}>Custom Alerts</Text>
              <Text style={styles.unlockDesc}>
                Set custom maintenance reminders
              </Text>
            </View>
            <TouchableOpacity
              style={styles.unlockBtn}
              onPress={handleUnlockAlerts}
              disabled={rewardedAd.isLoading}
            >
              {rewardedAd.isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Ionicons name="play-circle" size={22} color="#fff" />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={{ height: 40 }} />

      {/* Premium Upsell */}
      <TouchableOpacity
        style={styles.upgradeCard}
        onPress={() => setShowUpgrade(true)}
      >
        <View style={styles.upgradeIcon}>
          <Ionicons name="flash" size={24} color="#16a34a" />
        </View>
        <View>
          <Text style={styles.upgradeTitle}>Upgrade to Premium</Text>
          <Text style={styles.upgradeDesc}>
            Multi-vehicle, route planning, no ads
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#16a34a" />
      </TouchableOpacity>
    </ScrollView>

    {/* Premium Upgrade Modal with IAP integration */}
    <PremiumUpgradeModal
      visible={showUpgrade}
      onClose={() => setShowUpgrade(false)}
    />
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
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#166534',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  addBtn: {
    backgroundColor: '#16a34a',
    borderRadius: 24,
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#16a34a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#16a34a',
  },
  statLabel: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
  section: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#166534',
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  emptyIcon: {
    fontSize: 36,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
  },
  upgradeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    backgroundColor: '#F0FDF4',
    borderRadius: 14,
    marginHorizontal: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  upgradeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  upgradeTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#166534',
  },
  upgradeDesc: {
    fontSize: 12,
    color: '#15803D',
    marginTop: 2,
  },
  unlockCard: {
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
  unlockItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  unlockText: {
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
  unlockBtn: {
    backgroundColor: '#16a34a',
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
