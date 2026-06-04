import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useChargingStore } from '@/stores/chargingStore';
import { ChargeCard } from '@/components/ChargeCard';
import { SavingsWidget } from '@/components/SavingsWidget';
import { MaintenanceAlert } from '@/components/MaintenanceAlert';
import { AdBanner, PremiumUpgradeModal, InterstitialAdManager } from '@/components/AdBanner';
import { usePremium } from '@/hooks/usePremium';
import { Ionicons } from '@expo/vector-icons';

export default function ChargingScreen() {
  const sessions = useChargingStore(s => s.sessions);
  const alerts = useChargingStore(s => s.alerts);
  const getTotalKwh = useChargingStore(s => s.getTotalKwh);
  const getTotalCost = useChargingStore(s => s.getTotalCost);
  const getCostComparison = useChargingStore(s => s.getCostComparison);

  const { isPremium, isLoading, purchasePremium, restorePurchases } = usePremium();
  const interstitialManager = React.useMemo(() => InterstitialAdManager.getInstance(), []);

  const [refreshing, setRefreshing] = React.useState(false);
  const [showUpgrade, setShowUpgrade] = React.useState(false);

  const refresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      // Track view for interstitial ad
      interstitialManager.trackView();
    }, 500);
  };

  const costComp = getCostComparison();

  const todayStr = new Date().toDateString();
  const todaySessions = sessions.filter(s => new Date(s.date).toDateString() === todayStr);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={['#16a34a']} />}
    >
      {/* AdMob Banner */}
      <AdBanner />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>⚡ EV Charging Tracker</Text>
        <Text style={styles.subtitle}>Registra cada carga y ahorra</Text>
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
          <Text style={styles.statValue}>{costComp.evCostPerMonth.toFixed(0)}€</Text>
          <Text style={styles.statLabel}>Costo/Mes</Text>
        </View>
      </View>

      {/* Savings Widget */}
      <SavingsWidget comparison={costComp} />

      {/* Maintenance Alerts */}
      {alerts.filter(a => !a.isResolved).map(alert => (
        <MaintenanceAlert key={alert.id} alert={alert} />
      ))}

      {/* Today's Sessions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Hoy</Text>
        {todaySessions.length > 0 ? (
          todaySessions.map(session => (
            <ChargeCard key={session.id} session={session} />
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
        {sessions.slice(0, 5).map(session => (
          <ChargeCard key={session.id} session={session} />
        ))}
      </View>

      <View style={{ height: 40 }} />

      {/* Premium Upsell */}
      <TouchableOpacity style={styles.upgradeCard} onPress={() => setShowUpgrade(true)}>
        <View style={styles.upgradeIcon}>
          <Ionicons name="flash" size={24} color="#16a34a" />
        </View>
        <View>
          <Text style={styles.upgradeTitle}>Upgrade to Premium</Text>
          <Text style={styles.upgradeDesc}>Multi-vehicle, route planning, no ads</Text>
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
});
