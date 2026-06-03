import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { MaintenanceAlert } from '@/types';
import { useChargingStore } from '@/stores/chargingStore';

interface MaintenanceAlertCardProps {
  alert: MaintenanceAlert;
}

export default function MaintenanceAlertCard({ alert }: MaintenanceAlertCardProps) {
  const resolveAlert = useChargingStore((s) => s.resolveAlert);

  if (alert.isResolved) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="alert-circle" size={20} color="#f59e0b" />
        <Text style={styles.title}>{alert.title}</Text>
      </View>
      <Text style={styles.description}>{alert.description}</Text>
      <View style={styles.footer}>
        <Text style={styles.interval}>
          Cada {alert.chargeInterval} cargas
        </Text>
        <Text style={styles.next}>
          Próximo en: {alert.nextChargeNumber} carga(s)
        </Text>
      </View>
      <View style={styles.actions}>
        <Text style={styles.date}>
          Creado: {new Date(alert.createdAt).toLocaleDateString('es-ES')}
        </Text>
        <Text
          style={styles.resolveBtn}
          onPress={() => resolveAlert(alert.id)}
        >
          Marcar como resuelto
        </Text>
      </View>
    </View>
  );
}

export function MaintenanceAlertsList() {
  const alerts = useChargingStore((s) => s.alerts);
  const activeAlerts = alerts.filter((a) => !a.isResolved);

  if (activeAlerts.length === 0) {
    return (
      <View style={styles.empty}>
        <Ionicons name="checkmark-circle" size={32} color="#16a34a" />
        <Text style={styles.emptyText}>No hay alertas de mantenimiento</Text>
        <Text style={styles.emptySubtext}>
          Los recordatorios aparecerán cuando se acerque el intervalo de mantenimiento
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>⚙️ Alertas de Mantenimiento</Text>
      {activeAlerts.map((alert) => (
        <MaintenanceAlertCard key={alert.id} alert={alert} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  description: {
    fontSize: 14,
    color: '#4b5563',
    lineHeight: 20,
    marginBottom: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  interval: {
    fontSize: 12,
    color: '#6b7280',
  },
  next: {
    fontSize: 12,
    color: '#f59e0b',
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  date: {
    fontSize: 11,
    color: '#9ca3af',
  },
  resolveBtn: {
    fontSize: 12,
    color: '#16a34a',
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a2e',
    marginBottom: 12,
  },
  empty: {
    alignItems: 'center',
    padding: 24,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#16a34a',
    marginTop: 8,
  },
  emptySubtext: {
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'center',
    marginTop: 4,
  },
});
