import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { useChargingStore } from '@/stores/chargingStore';
import { SavingsWidget } from '@/components/SavingsWidget';
import { AdBanner } from '@/components/AdBanner';
import { useInterstitial } from '@/hooks/useInterstitial';
import { useRewardedAd } from '@/hooks/useRewardedAd';
import { REWARDED_AD_FEATURES } from '@/services/adConfig';
import { Ionicons } from '@expo/vector-icons';

export default function SavingsScreen() {
  const settings = useChargingStore((s) => s.settings);
  const updateSettings = useChargingStore((s) => s.updateSettings);
  const getCostComparison = useChargingStore((s) => s.getCostComparison);
  const getMonthlyProjection = useChargingStore(
    (s) => s.getMonthlyProjection
  );
  const sessions = useChargingStore((s) => s.sessions);

  const interstitial = useInterstitial();
  const rewardedAd = useRewardedAd();

  const costComp = getCostComparison();
  const projections = getMonthlyProjection();

  const [evEfficiency, setEvEfficiency] = React.useState(
    settings.evEfficiency.toString()
  );
  const [gasKmPerLiter, setGasKmPerLiter] = React.useState(
    settings.gasKmPerLiter.toString()
  );
  const [gasPrice, setGasPrice] = React.useState(
    settings.gasPricePerLiter.toString()
  );
  const [monthlyKm, setMonthlyKm] = React.useState(
    settings.monthlyKm.toString()
  );

  const handleSave = () => {
    updateSettings({
      evEfficiency: parseFloat(evEfficiency) || 18,
      gasKmPerLiter: parseFloat(gasKmPerLiter) || 12,
      gasPricePerLiter: parseFloat(gasPrice) || 1.6,
      monthlyKm: parseFloat(monthlyKm) || 1500,
    });
  };

  const totalCharges = sessions.length;
  const totalKwh = sessions.reduce((sum, s) => sum + s.kwh, 0);
  const totalCost = sessions.reduce((sum, s) => sum + s.cost, 0);

  /**
   * Show interstitial ad on savings screen.
   */
  const handleShowInterstitial = () => {
    interstitial.show();
  };

  /**
   * Watch rewarded ad to remove banner ads temporarily.
   */
  const handleUnlockRemoveAds = async () => {
    const rewarded = await rewardedAd.show(
      REWARDED_AD_FEATURES.REMOVE_BANNER_ADS
    );
    if (rewarded) {
      // In production, persist this state in the store
      // For now, just show confirmation
      // This would set a flag to hide banner ads for a period
      console.log('Banner ads removed for this session');
    }
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* AdMob Banner — Savings screen */}
      <AdBanner />

      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>💰 Ahorro</Text>
          <TouchableOpacity
            style={styles.interstitialBtn}
            onPress={handleShowInterstitial}
          >
            <Ionicons name="expand" size={18} color="#16a34a" />
            <Text style={styles.interstitialBtnText}>Full Screen</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.subtitle}>
          Proyección de ahorro EV vs Gasolina
        </Text>
      </View>

      {/* Big Savings Number */}
      <View style={styles.savingsHero}>
        <Text style={styles.savingsHeroLabel}>Ahorro Anual Estimado</Text>
        <Text style={styles.savingsHeroValue}>
          {costComp.annualSavings.toFixed(0)}€
        </Text>
        <Text style={styles.savingsHeroSub}>
          {costComp.monthlySavings.toFixed(0)}€ por mes
        </Text>
      </View>

      {/* Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Configuración</Text>
        <View style={styles.settingsCard}>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>
              Consumo EV (kWh/100km)
            </Text>
            <TextInput
              style={styles.settingInput}
              value={evEfficiency}
              onChangeText={setEvEfficiency}
              keyboardType="numeric"
            />
          </View>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>
              km por litro (gasolina)
            </Text>
            <TextInput
              style={styles.settingInput}
              value={gasKmPerLiter}
              onChangeText={setGasKmPerLiter}
              keyboardType="numeric"
            />
          </View>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>
              Precio gasolina (€/L)
            </Text>
            <TextInput
              style={styles.settingInput}
              value={gasPrice}
              onChangeText={setGasPrice}
              keyboardType="numeric"
            />
          </View>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>km mensuales</Text>
            <TextInput
              style={styles.settingInput}
              value={monthlyKm}
              onChangeText={setMonthlyKm}
              keyboardType="numeric"
            />
          </View>
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>Guardar</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Rewarded Ad: Remove Banner Ads */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🎁 Unlock Features</Text>
        <TouchableOpacity
          style={styles.unlockCard}
          onPress={handleUnlockRemoveAds}
          disabled={rewardedAd.isLoading}
        >
          <Ionicons name="remove-circle" size={22} color="#16a34a" />
          <View style={styles.unlockInfo}>
            <Text style={styles.unlockTitle}>Remove Banner Ads</Text>
            <Text style={styles.unlockDesc}>
              Watch a video to hide banner ads for this session
            </Text>
          </View>
          {rewardedAd.isLoading ? (
            <ActivityIndicator color="#16a34a" />
          ) : (
            <Ionicons name="play-circle" size={22} color="#16a34a" />
          )}
        </TouchableOpacity>
      </View>

      {/* Cost Breakdown */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Desglose de Costos</Text>
        <View style={styles.breakdownCard}>
          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>Costo/kWh EV</Text>
            <Text style={styles.breakdownValue}>
              {settings.evEfficiency > 0
                ? (
                    settings.evEfficiency /
                      100 *
                      costComp.evCostPerKm
                  ).toFixed(3)
                : '—'}
              €/100km
            </Text>
          </View>
          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>EV por mes</Text>
            <Text style={styles.breakdownValue}>
              {costComp.evCostPerMonth.toFixed(0)}€
            </Text>
          </View>
          <View style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>Gasolina por mes</Text>
            <Text style={styles.breakdownValue}>
              {costComp.gasCostPerMonth.toFixed(0)}€
            </Text>
          </View>
        </View>
      </View>

      {/* Projections */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Proyección a 12 Meses</Text>
        <View style={styles.projectionCard}>
          <View style={styles.projectionHeader}>
            <Text style={styles.projectionCol}>Mes</Text>
            <Text style={styles.projectionCol}>EV</Text>
            <Text style={styles.projectionCol}>Gas</Text>
            <Text
              style={[
                styles.projectionCol,
                { color: '#16a34a' },
              ]}
            >
              Ahorro
            </Text>
          </View>
          {projections.slice(0, 12).map((p, i) => (
            <View key={i} style={styles.projectionRow}>
              <Text style={styles.projectionCol}>{p.month}</Text>
              <Text style={styles.projectionCol}>
                {p.evCost.toFixed(0)}€
              </Text>
              <Text style={styles.projectionCol}>
                {p.gasCost.toFixed(0)}€
              </Text>
              <Text
                style={[
                  styles.projectionCol,
                  { color: '#16a34a', fontWeight: '700' },
                ]}
              >
                {p.savings.toFixed(0)}€
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Total Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Total Acumulado</Text>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{totalCharges}</Text>
            <Text style={styles.statLabel}>Cargas</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {totalKwh.toFixed(0)}
            </Text>
            <Text style={styles.statLabel}>kWh</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {totalCost.toFixed(0)}€
            </Text>
            <Text style={styles.statLabel}>Gastado</Text>
          </View>
        </View>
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
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  savingsHero: {
    marginHorizontal: 16,
    marginBottom: 20,
    backgroundColor: '#16a34a',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
  },
  savingsHeroLabel: {
    fontSize: 14,
    color: '#BBF7D0',
    fontWeight: '500',
  },
  savingsHeroValue: {
    fontSize: 42,
    fontWeight: '800',
    color: '#fff',
    marginTop: 4,
  },
  savingsHeroSub: {
    fontSize: 14,
    color: '#BBF7D0',
    marginTop: 4,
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
  settingsCard: {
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
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  settingLabel: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  settingInput: {
    fontSize: 16,
    color: '#16a34a',
    fontWeight: '700',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    width: 80,
    textAlign: 'right',
  },
  saveBtn: {
    marginTop: 16,
    backgroundColor: '#16a34a',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  breakdownCard: {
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
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  breakdownLabel: {
    fontSize: 14,
    color: '#666',
  },
  breakdownValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  projectionCard: {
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
  projectionHeader: {
    flexDirection: 'row',
    paddingBottom: 10,
    borderBottomWidth: 2,
    borderBottomColor: '#E0E0E0',
  },
  projectionCol: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
  },
  projectionRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F8F8F8',
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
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
    fontSize: 20,
    fontWeight: '800',
    color: '#16a34a',
  },
  statLabel: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
  unlockCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 16,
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
