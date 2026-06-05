import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Switch,
} from 'react-native';

export default function SettingsScreen() {
  const [unitType, setUnitType] = useState('kwh');
  const [alertsEnabled, setAlertsEnabled] = useState(true);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>⚙️ Configuración</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Unidades</Text>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>⚡</Text>
              <View>
                <Text style={styles.settingLabel}>Unidad de Energía</Text>
                <Text style={styles.settingValue}>{unitType === 'kwh' ? 'Kilovatios-hora (kWh)' : 'Kilovatios (kW)'}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Alertas</Text>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>🔔</Text>
              <View>
                <Text style={styles.settingLabel}>Alertas de Ahorro</Text>
                <Text style={styles.settingValue}>Notificaciones sobre ahorro de carga</Text>
              </View>
            </View>
            <Switch value={alertsEnabled} onValueChange={setAlertsEnabled} trackColor={{ false: '#2a2a3e', true: '#16a34a44' }} thumbColor={alertsEnabled ? '#16a34a' : '#555555'} />
          </View>
        </View>

        <View style={styles.aboutSection}>
          <Text style={styles.aboutTitle}>EV Charging Tracker</Text>
          <Text style={styles.aboutVersion}>Versión 1.1.0</Text>
          <Text style={styles.aboutDesc}>Registra y analiza tus cargas de vehículo eléctrico.</Text>
          <Text style={styles.aboutMade}>Hecho con ❤️ por Midrocket</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0a' },
  scrollView: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 32 },
  header: { marginBottom: 20, paddingTop: 8 },
  headerTitle: { color: '#FFFFFF', fontSize: 28, fontWeight: '800' },
  section: { backgroundColor: '#1a1a2e', borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#2a2a3e' },
  sectionTitle: { color: '#888888', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  settingLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  settingIcon: { fontSize: 22 },
  settingLabel: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  settingValue: { color: '#888888', fontSize: 12, marginTop: 2 },
  aboutSection: { alignItems: 'center', padding: 20 },
  aboutTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  aboutVersion: { color: '#555555', fontSize: 12, marginTop: 4 },
  aboutDesc: { color: '#888888', fontSize: 12, textAlign: 'center', marginTop: 8, lineHeight: 18 },
  aboutMade: { color: '#16a34a', fontSize: 12, marginTop: 12, fontWeight: '600' },
});
