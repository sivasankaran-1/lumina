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

interface ConnectionLostScreenProps {
  onNavigateBack: () => void;
  onNavigateToWrite: () => void;
}

export const ConnectionLostScreen: React.FC<ConnectionLostScreenProps> = ({
  onNavigateBack,
  onNavigateToWrite,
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

      {/* Main Content */}
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Connection Lost Hero */}
        <View style={styles.heroContainer}>
          <View style={styles.iconRing}>
            <Text style={styles.errorIcon}>⚠️</Text>
          </View>
          <Text style={styles.headline}>Connection Lost</Text>
          <Text style={styles.description}>
            The connection to your keychain was lost during transmission. Please hold your phone steady against the tag and try again.
          </Text>
        </View>

        {/* Error Details Card */}
        <View style={styles.errorCard}>
          <Text style={styles.cardHeader}>NFC ERROR STATUS</Text>
          <Text style={styles.cardBody}>Transceiver communication timeout</Text>
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.footer}>
        <TouchableOpacity onPress={onNavigateToWrite} style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>Retry Transfer</Text>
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
    borderColor: '#ff3b30',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    shadowColor: '#ff3b30',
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
  errorCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EAE6DF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  cardHeader: {
    fontSize: 10,
    fontWeight: '800',
    color: '#8E8E93',
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  cardBody: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ff3b30',
    textAlign: 'center',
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
