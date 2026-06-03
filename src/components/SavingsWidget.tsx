import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { SavingsProjection } from '@/types';

interface SavingsWidgetProps {
  monthlySavings: number;
  annualSavings: number;
  evCostPerMonth: number;
  gasCostPerMonth: number;
  evCostPerKm: number;
  gasCostPerKm: number;
  formatCost: (amount: number) => string;
  projections: SavingsProjection[];
}

export default function SavingsWidget({
  monthlySavings,
  annualSavings,
  evCostPerMonth,
  gasCostPerMonth,
  evCostPerKm,
  gasCostPerKm,
  formatCost,
  projections,
}: SavingsWidgetProps) {
  const savingsPercentage = gasCostPerMonth > 0
    ? ((monthlySavings / gasCostPerMonth) * 100).toFixed(0)
    : '0';

  return (
    <View style={styles.container}>
      <Text style={styles.title}>💰 Ahorro EV vs Gasolina</Text>

      {/* Main savings card */}
      <View style={styles.mainCard}>
        <View style={styles.savingsAmount}>
          <Ionicons name="leaf" size={24} color="#ffffff" />
          <Text style={styles.savingsValue}>{formatCost(monthlySavings)}</Text>
          <Text style={styles.savingsLabel}>ahorro mensual</Text>
        </View>
        <View style={styles.annualRow}>
          <Text style={styles.annualText}>Ahorro anual: </Text>
          <Text style={styles.annualValue}>{formatCost(annualSavings)}</Text>
        </View>
      </View>

      {/* Comparison bars */}
      <View style={styles.comparison}>
        <View style={styles.comparisonRow}>
          <Text style={styles.comparisonLabel}>⚡ EV</Text>
          <View style={styles.barContainer}>
            <View
              style={[
                styles.bar,
                styles.evBar,
                {
                  width: `${Math.min((evCostPerMonth / Math.max(gasCostPerMonth, 1)) * 100, 100)}%`,
                },
              ]}
            />
          </View>
          <Text style={styles.comparisonValue}>{formatCost(evCostPerMonth)}</Text>
        </View>
        <View style={styles.comparisonRow}>
          <Text style={styles.comparisonLabel}>⛽ Gasolina</Text>
          <View style={styles.barContainer}>
            <View
              style={[
                styles.bar,
                styles.gasBar,
                { width: '100%' },
              ]}
            />
          </View>
          <Text style={styles.comparisonValue}>{formatCost(gasCostPerMonth)}</Text>
        </View>
      </View>

      {/* Per km comparison */}
      <View style={styles.perKmRow}>
        <View style={styles.perKmItem}>
          <Text style={styles.perKmLabel}>Coste/km EV</Text>
          <Text style={styles.perKmValue}>{formatCost(evCostPerKm)}</Text>
        </View>
        <View style={styles.perKmItem}>
          <Text style={styles.perKmLabel}>Coste/km Gasolina</Text>
          <Text style={styles.perKmValue}>{formatCost(gasCostPerKm)}</Text>
        </View>
      </View>

      {/* Savings percentage badge */}
      <View style={styles.badge}>
        <Ionicons name="trending-up" size={16} color="#16a34a" />
        <Text style={styles.badgeText}>
          Ahorras un {savingsPercentage}% respecto a un vehículo de gasolina
        </Text>
      </View>

      {/* 12-month projection */}
      {projections.length > 0 && (
        <View style={styles.projectionSection}>
          <Text style={styles.projectionTitle}>Proyección a 12 meses</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.projectionScroll}>
            {projections.map((p, i) => (
              <View key={i} style={styles.projectionCard}>
                <Text style={styles.projectionMonth}>{p.month}</Text>
                <Text style={styles.projectionSavings}>{formatCost(p.savings)}</Text>
                <Text style={styles.projectionCumulative}>
                  Acum: {formatCost(p.cumulativeSavings)}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a2e',
    marginBottom: 16,
  },
  mainCard: {
    backgroundColor: 'linear-gradient(135deg, #16a34a, #0d9488)',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
  },
  savingsAmount: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  savingsValue: {
    fontSize: 28,
    fontWeight: '800',
    color: '#ffffff',
  },
  savingsLabel: {
    fontSize: 14,
    color: '#d1fae5',
    marginTop: 4,
  },
  annualRow: {
    marginTop: 8,
    alignItems: 'center',
  },
  annualText: {
    fontSize: 14,
    color: '#d1fae5',
  },
  annualValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  comparison: {
    marginBottom: 12,
  },
  comparisonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  comparisonLabel: {
    fontSize: 13,
    color: '#4b5563',
    width: 90,
  },
  barContainer: {
    flex: 1,
    height: 20,
    backgroundColor: '#f3f4f6',
    borderRadius: 10,
    overflow: 'hidden',
    marginHorizontal: 8,
  },
  bar: {
    height: '100%',
    borderRadius: 10,
  },
  evBar: {
    backgroundColor: '#16a34a',
  },
  gasBar: {
    backgroundColor: '#f59e0b',
  },
  comparisonValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1a1a2e',
    width: 70,
    textAlign: 'right',
  },
  perKmRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  perKmItem: {
    alignItems: 'center',
    flex: 1,
  },
  perKmLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  perKmValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#16a34a',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#f0fdf4',
    borderRadius: 8,
    padding: 10,
    marginBottom: 16,
  },
  badgeText: {
    fontSize: 13,
    color: '#16a34a',
    fontWeight: '600',
  },
  projectionSection: {
    marginTop: 8,
  },
  projectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4b5563',
    marginBottom: 8,
  },
  projectionScroll: {
    maxHeight: 140,
  },
  projectionCard: {
    backgroundColor: '#f0fdf4',
    borderRadius: 10,
    padding: 10,
    marginRight: 8,
    minWidth: 100,
    alignItems: 'center',
  },
  projectionMonth: {
    fontSize: 11,
    color: '#6b7280',
    marginBottom: 4,
  },
  projectionSavings: {
    fontSize: 14,
    fontWeight: '700',
    color: '#16a34a',
  },
  projectionCumulative: {
    fontSize: 10,
    color: '#9ca3af',
    marginTop: 2,
  },
});
