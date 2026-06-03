import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useChargingStore } from '@/stores/chargingStore';
import type { ChargeSession } from '@/types';

interface ChargeCardProps {
  session: ChargeSession;
  formatCost: (amount: number) => string;
  formatKwh: (kwh: number) => string;
}

export default function ChargeCard({
  session,
  formatCost,
  formatKwh,
}: ChargeCardProps) {
  const removeSession = useChargingStore((s) => s.removeSession);

  const handleDelete = () => {
    Alert.alert(
      'Eliminar carga',
      '¿Estás seguro de que quieres eliminar esta sesión de carga?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => removeSession(session.id),
        },
      ]
    );
  };

  const date = new Date(session.date);
  const formattedDate = date.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const costPerKwh = session.kwh > 0 ? session.cost / session.kwh : 0;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.station}>{session.station || 'Estación desconocida'}</Text>
          <Text style={styles.date}>{formattedDate}</Text>
        </View>
        <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn}>
          <Ionicons name="trash-outline" size={18} color="#ef4444" />
        </TouchableOpacity>
      </View>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <Ionicons name="flash" size={20} color="#16a34a" />
          <Text style={styles.statValue}>{formatKwh(session.kwh)}</Text>
        </View>
        <View style={styles.stat}>
          <Ionicons name="cash" size={20} color="#16a34a" />
          <Text style={styles.statValue}>{formatCost(session.cost)}</Text>
        </View>
        <View style={styles.stat}>
          <Ionicons name="trending-up" size={20} color="#0d9488" />
          <Text style={styles.statValue}>{formatCost(costPerKwh)}/kWh</Text>
        </View>
      </View>

      {(session.chargeLevelFrom > 0 || session.chargeLevelTo > 0) && (
        <View style={styles.levelBar}>
          <Text style={styles.levelLabel}>
            {session.chargeLevelFrom}% → {session.chargeLevelTo}%
          </Text>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${session.chargeLevelTo}%` },
              ]}
            />
          </View>
        </View>
      )}

      {session.notes ? (
        <Text style={styles.notes}>{session.notes}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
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
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  station: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  date: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2,
  },
  deleteBtn: {
    padding: 4,
  },
  stats: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  levelBar: {
    marginBottom: 8,
  },
  levelLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#e5e7eb',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#16a34a',
    borderRadius: 3,
  },
  notes: {
    fontSize: 13,
    color: '#6b7280',
    fontStyle: 'italic',
    marginTop: 4,
  },
});
