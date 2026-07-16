import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  StatusBar,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface UnsupportedTagScreenProps {
  onNavigateBack: () => void;
  onNavigateToSelectImage: () => void;
}

export const UnsupportedTagScreen: React.FC<UnsupportedTagScreenProps> = ({
  onNavigateBack,
  onNavigateToSelectImage,
}) => {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAF6F0" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onNavigateBack} style={styles.backButton}>
          <Text style={styles.headerIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>LUMINA</Text>
        <View style={styles.placeholderIcon} />
      </View>

      {/* Main Content Area */}
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Rejection Hero */}
        <View style={styles.heroContainer}>
          <View style={styles.iconRing}>
            {/* Unicode block icon */}
            <Text style={styles.errorIcon}>🚫</Text>
          </View>
          <Text style={styles.headline}>Unsupported Tag</Text>
          <Text style={styles.description}>
            The NFC tag you scanned is not compatible with Lumina. This app currently only supports 1.54" 4-color BWRY e-ink keychains.
          </Text>
        </View>

        {/* Compatibility Info Card */}
        <View style={styles.infoCard}>
          <View style={styles.row}>
            <Text style={styles.warningIcon}>⚠️</Text>
            <View style={styles.rowTextContainer}>
              <Text style={styles.cardHeader}>DETECTED</Text>
              <Text style={styles.cardBody}>Standard NFC Card (NTAG213)</Text>
            </View>
          </View>
          
          <View style={styles.divider} />
          
          <View style={styles.row}>
            <Text style={styles.checkIcon}>✓</Text>
            <View style={styles.rowTextContainer}>
              <Text style={styles.cardHeader}>REQUIRED</Text>
              <Text style={styles.cardBody}>Lumina E-Ink Keychain (TN2115S2)</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.footer}>
        <TouchableOpacity onPress={onNavigateToSelectImage} style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>Scan Another Tag</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={onNavigateBack} style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF6F0',
  },
  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EAE6DF',
    backgroundColor: '#FAF6F0',
  },
  backButton: {
    padding: 8,
  },
  headerIcon: {
    fontSize: 22,
    color: '#131313',
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#131313',
    letterSpacing: -0.5,
  },
  placeholderIcon: {
    width: 32,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  heroContainer: {
    alignItems: 'center',
    marginBottom: 40,
    paddingHorizontal: 16,
  },
  iconRing: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: '#131313',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    shadowColor: '#B85C5C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  errorIcon: {
    fontSize: 48,
  },
  headline: {
    fontSize: 24,
    fontWeight: '800',
    color: '#131313',
    textAlign: 'center',
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: '#6B6B6B',
    textAlign: 'center',
    lineHeight: 20,
    fontWeight: '500',
  },
  infoCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EAE6DF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  rowTextContainer: {
    flex: 1,
  },
  warningIcon: {
    fontSize: 18,
  },
  checkIcon: {
    fontSize: 18,
    color: '#34c759',
    fontWeight: 'bold',
  },
  cardHeader: {
    fontSize: 10,
    fontWeight: '800',
    color: '#8E8E93',
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  cardBody: {
    fontSize: 14,
    fontWeight: '600',
    color: '#131313',
  },
  divider: {
    height: 1,
    backgroundColor: '#EAE6DF',
    marginVertical: 16,
  },
  footer: {
    padding: 24,
    gap: 12,
  },
  primaryButton: {
    backgroundColor: '#131313',
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButton: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EAE6DF',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  secondaryButtonText: {
    color: '#131313',
    fontSize: 16,
    fontWeight: '700',
  },
});
