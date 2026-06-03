import React from 'react';
import { StyleSheet, View, Text, Modal, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export function AdBanner() {
  return (
    <View style={styles.adBanner}>
      <Text style={styles.adLabel}>AD</Text>
    </View>
  );
}

export function PremiumUpgradeModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Ionicons name="close" size={24} color="#666" />
          </TouchableOpacity>
          <View style={styles.premiumIcon}>
            <Ionicons name="flash" size={48} color="#16a34a" />
          </View>
          <Text style={styles.premiumTitle}>Upgrade to Premium</Text>
          <Text style={styles.premiumDesc}>Unlock advanced EV features</Text>

          <View style={styles.featureList}>
            {[
              { icon: 'analytics', text: 'Advanced charging cost analysis' },
              { icon: 'car', text: 'Multiple vehicle support' },
              { icon: 'navigate', text: 'Route planning with chargers' },
              { icon: 'notifications', text: 'Charging station alerts' },
              { icon: 'download', text: 'Export charging data' },
              { icon: 'ad-off', text: 'No ads experience' },
            ].map((f, i) => (
              <View key={i} style={styles.featureItem}>
                <Ionicons name={f.icon as any} size={18} color="#16a34a" />
                <Text style={styles.featureText}>{f.text}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity style={styles.upgradeBtn}>
            <Text style={styles.upgradeBtnText}>Upgrade — $2.99</Text>
          </TouchableOpacity>
          <Text style={styles.upgradeSub}>One-time purchase · Restore Purchase</Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  adBanner: {
    height: 50,
    backgroundColor: '#F0F0F0',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  adLabel: {
    fontSize: 11,
    color: '#999',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '88%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
  },
  closeBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  premiumIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  premiumTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1F2937',
  },
  premiumDesc: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
    marginBottom: 16,
  },
  featureList: {
    width: '100%',
    marginBottom: 20,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
  },
  featureText: {
    fontSize: 14,
    color: '#374151',
  },
  upgradeBtn: {
    backgroundColor: '#16a34a',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 32,
    width: '100%',
    alignItems: 'center',
  },
  upgradeBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  upgradeSub: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 8,
  },
});
