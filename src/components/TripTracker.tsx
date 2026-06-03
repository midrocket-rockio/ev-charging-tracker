import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useChargingStore } from '@/stores/chargingStore';
import type { Trip } from '@/types';

interface TripTrackerCardProps {
  trip: Trip;
  formatKwh: (kwh: number) => string;
}

export default function TripTrackerCard({ trip, formatKwh }: TripTrackerCardProps) {
  const consumption = trip.distanceKm > 0
    ? (trip.kwhUsed / trip.distanceKm * 100).toFixed(1)
    : '0.0';

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.date}>
          {new Date(trip.date).toLocaleDateString('es-ES', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}
        </Text>
        {trip.chargeSessionId && (
          <View style={styles.linkBadge}>
            <Ionicons name="flash" size={12} color="#16a34a" />
            <Text style={styles.linkText}>Vinculado</Text>
          </View>
        )}
      </View>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <Ionicons name="navigate" size={18} color="#0d9488" />
          <View>
            <Text style={styles.statLabel}>Distancia</Text>
            <Text style={styles.statValue}>{trip.distanceKm.toFixed(0)} km</Text>
          </View>
        </View>
        <View style={styles.stat}>
          <Ionicons name="flash" size={18} color="#16a34a" />
          <View>
            <Text style={styles.statLabel}>Consumo</Text>
            <Text style={styles.statValue}>{formatKwh(trip.kwhUsed)}</Text>
          </View>
        </View>
        <View style={styles.stat}>
          <Ionicons name="trending-down" size={18} color="#8b5cf6" />
          <View>
            <Text style={styles.statLabel}>Consumo/km</Text>
            <Text style={styles.statValue}>{consumption} kWh/100km</Text>
          </View>
        </View>
      </View>

      {(trip.rangeStart > 0 || trip.rangeEnd > 0) && (
        <View style={styles.rangeBar}>
          <View style={styles.rangeInfo}>
            <Text style={styles.rangeLabel}>
              Inicio: {trip.rangeStart}% → Fin: {trip.rangeEnd}%
            </Text>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${trip.rangeEnd}%`,
                  left: `${trip.rangeStart}%`,
                },
              ]}
            />
          </View>
        </View>
      )}
    </View>
  );
}

export function TripTracker() {
  const trips = useChargingStore((s) => s.trips);
  const removeTrip = useChargingStore((s) => s.removeTrip);
  const formatKwh = (kwh: number) => `${kwh.toFixed(1)} kWh`;

  const avgConsumption = trips.length > 0
    ? (trips.reduce((s, t) => s + t.kwhUsed, 0) /
        trips.reduce((s, t) => s + t.distanceKm, 0) * 100).toFixed(1)
    : '0.0';

  const totalDistance = trips.reduce((s, t) => s + t.distanceKm, 0);

  if (trips.length === 0) {
    return (
      <View style={styles.empty}>
        <Ionicons name="car-sport" size={32} color="#d1d5db" />
        <Text style={styles.emptyText}>No hay viajes registrados</Text>
        <Text style={styles.emptySubtext}>
          Registra tus viajes para hacer seguimiento del consumo y autonomía
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Summary */}
      <View style={styles.summary}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryNum}>{totalDistance.toFixed(0)}</Text>
          <Text style={styles.summaryLabel}>km totales</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryNum}>{avgConsumption}</Text>
          <Text style={styles.summaryLabel}>kWh/100km promedio</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryNum}>{trips.length}</Text>
          <Text style={styles.summaryLabel}>viajes</Text>
        </View>
      </View>

      {/* Trip list */}
      <ScrollView showsVerticalScrollIndicator={false}>
        {trips.map((trip) => (
          <TripTrackerCard key={trip.id} trip={trip} formatKwh={formatKwh} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  summaryItem: {
    alignItems: 'center',
    flex: 1,
  },
  summaryNum: {
    fontSize: 22,
    fontWeight: '800',
    color: '#16a34a',
  },
  summaryLabel: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 2,
  },
  summaryDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#e5e7eb',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  date: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  linkBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  linkText: {
    fontSize: 11,
    color: '#16a34a',
    fontWeight: '600',
  },
  stats: {
    flexDirection: 'row',
    gap: 12,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  statLabel: {
    fontSize: 11,
    color: '#6b7280',
  },
  statValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  rangeBar: {
    marginTop: 12,
  },
  rangeInfo: {
    marginBottom: 4,
  },
  rangeLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
    position: 'relative',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#16a34a',
    borderRadius: 4,
    position: 'absolute',
  },
  empty: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#ffffff',
    borderRadius: 16,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a2e',
    marginTop: 8,
  },
  emptySubtext: {
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'center',
    marginTop: 4,
  },
});
