import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRenderJob } from '../store/useRenderJob';
import { indicesToBmpBase64 } from '../modules/bmpHelper';
import { DEVICE_PROFILES } from '../constants/tagProfile';
import { DevicePreview } from '../components/DevicePreview';
import defaultKeychainImage from '../assets/keychain_default.png';

interface HomeScreenProps {
  onNavigateToSelectImage: () => void;
  onNavigateToWrite: () => void;
}

const STATIC_KEYCHAIN_IMAGE = Image.resolveAssetSource(defaultKeychainImage).uri;

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigateToSelectImage,
  onNavigateToWrite,
}) => {
  const {
    originalImageUri,
    ditheredIndices,
    selectedDeviceId,
  } = useRenderJob();

  const activeDevice =
    DEVICE_PROFILES.find((p) => p.id === selectedDeviceId) || DEVICE_PROFILES[0];

  // If we have dithered indices, render them, otherwise render original or placeholder
  const ditheredBmpBase64 = ditheredIndices
    ? indicesToBmpBase64(ditheredIndices, activeDevice.width, activeDevice.height)
    : null;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAF6F0" />
      
      {/* TopAppBar */}
      <View style={styles.topAppBar}>
        <View style={styles.headerSpacer} />
        <Text style={styles.appTitle}>LUMINA</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Status Indicator */}
        <View style={styles.statusRow}>
          <View style={styles.statusDot} />
          <Text style={styles.statusLabel}>{activeDevice.name}</Text>
        </View>

        {/* E-Paper Mockup Container */}
        <View style={styles.mockupContainer}>
          <DevicePreview
            device={activeDevice}
            ditheredBmpBase64={null}
            originalImageUri={null}
            placeholderUri={STATIC_KEYCHAIN_IMAGE}
          />
        </View>

        {/* Title & Subtitle */}
        <View style={styles.heroTextContainer}>
          <Text style={styles.heroTitle}>Lumina</Text>
          <Text style={styles.heroSubtitle}>Snap a photo. Print it to your keychain.</Text>
        </View>

        {/* CTA Button & Help Text */}
        <View style={styles.ctaContainer}>
          <TouchableOpacity style={styles.makeButton} onPress={onNavigateToSelectImage}>
            <Text style={styles.makeButtonText}>Make a tag</Text>
            <Text style={styles.boltIcon}>⚡</Text>
          </TouchableOpacity>
          
          <View style={styles.hintContainer}>
            <View style={styles.pulsingRing} />
            <Text style={styles.hintText}>Hold your phone to the tag to write</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF6F0',
  },
  topAppBar: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EAE6DF',
    backgroundColor: '#FAF6F0',
  },
  headerSpacer: {
    width: 24,
  },
  appTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#131313',
    letterSpacing: 4,
    textAlign: 'center',
  },
  scrollContainer: {
    padding: 24,
    alignItems: 'center',
    paddingBottom: 24,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 28,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#B85C5C',
  },
  statusLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B6B6B',
    letterSpacing: 1.5,
  },
  mockupContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  heroTextContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#131313',
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  heroSubtitle: {
    fontSize: 14,
    color: '#6B6B6B',
    fontWeight: '500',
    textAlign: 'center',
    paddingHorizontal: 16,
  },
  ctaContainer: {
    width: '100%',
    alignItems: 'center',
    gap: 12,
    marginBottom: 40,
  },
  makeButton: {
    width: '80%',
    height: 54,
    backgroundColor: '#131313',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  makeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  boltIcon: {
    fontSize: 16,
    color: '#D9B356',
  },
  hintContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pulsingRing: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#EAE6DF',
    backgroundColor: '#FAF6F0',
  },
  hintText: {
    fontSize: 12,
    color: '#6B6B6B',
    fontWeight: '600',
  },
});

