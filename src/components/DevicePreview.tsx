import React from 'react';
import { StyleSheet, View, Image, Text, ActivityIndicator } from 'react-native';
import { DeviceProfile } from '../constants/tagProfile';

interface DevicePreviewProps {
  device: DeviceProfile;
  ditheredBmpBase64: string | null;
  originalImageUri: string | null;
  placeholderUri?: string | null;
  isProcessing?: boolean;
}

export const DevicePreview: React.FC<DevicePreviewProps> = ({
  device,
  ditheredBmpBase64,
  originalImageUri,
  placeholderUri,
  isProcessing = false,
}) => {
  const renderBezelContent = () => {
    if (isProcessing) {
      return (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#131313" />
          <Text style={styles.loaderText}>Processing...</Text>
        </View>
      );
    }

    if (ditheredBmpBase64) {
      return (
        <Image
          source={{ uri: `data:image/bmp;base64,${ditheredBmpBase64}` }}
          style={styles.displayImage}
          resizeMode="stretch"
        />
      );
    }

    if (originalImageUri) {
      return (
        <Image
          source={{ uri: originalImageUri }}
          style={styles.displayImage}
          resizeMode="cover"
        />
      );
    }

    if (placeholderUri) {
      return (
        <Image
          source={{ uri: placeholderUri }}
          style={styles.displayImage}
          resizeMode="cover"
        />
      );
    }

    return (
      <View style={styles.placeholderScreen}>
        <Text style={styles.placeholderText}>No Image Selected</Text>
      </View>
    );
  };

  if (device.previewType === 'keychain') {
    return (
      <View style={styles.keychainBezel}>
        <View style={styles.keychainLoop} />
        <View style={styles.keychainScreenBorder}>
          <View style={styles.keychainScreen}>
            {renderBezelContent()}
          </View>
        </View>
      </View>
    );
  }

  if (device.previewType === 'badge') {
    return (
      <View style={styles.badgeBezel}>
        <View style={styles.badgeClipSlot} />
        <View style={styles.badgeScreenBorder}>
          <View style={styles.badgeScreen}>
            {renderBezelContent()}
          </View>
        </View>
      </View>
    );
  }

  // Default / Card Bezel
  return (
    <View style={styles.cardBezel}>
      <View style={styles.cardScreenBorder}>
        <View style={styles.cardScreen}>
          {renderBezelContent()}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  // Keychain Bezel Styles
  keychainBezel: {
    width: 210,
    height: 240,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#EAE6DF',
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  keychainLoop: {
    width: 26,
    height: 10,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#EAE6DF',
    backgroundColor: '#FAF6F0',
    position: 'absolute',
    top: -10,
    zIndex: -1,
  },
  keychainScreenBorder: {
    width: '100%',
    aspectRatio: 1,
    borderWidth: 1.5,
    borderColor: '#FAF6F0',
    borderRadius: 14,
    overflow: 'hidden',
  },
  keychainScreen: {
    flex: 1,
    backgroundColor: '#F5F5F0',
    borderWidth: 1,
    borderColor: '#EAE6DF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Badge Bezel Styles
  badgeBezel: {
    width: 270,
    height: 160,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EAE6DF',
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  badgeClipSlot: {
    width: 50,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#EAE6DF',
    backgroundColor: '#FAF6F0',
    position: 'absolute',
    top: 8,
  },
  badgeScreenBorder: {
    width: '100%',
    height: '75%',
    marginTop: 12,
    borderWidth: 1.5,
    borderColor: '#FAF6F0',
    borderRadius: 8,
    overflow: 'hidden',
  },
  badgeScreen: {
    flex: 1,
    backgroundColor: '#F5F5F0',
    borderWidth: 1,
    borderColor: '#EAE6DF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Card Bezel Styles
  cardBezel: {
    width: 260,
    height: 195,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EAE6DF',
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  cardScreenBorder: {
    width: '100%',
    height: '100%',
    borderWidth: 1.5,
    borderColor: '#FAF6F0',
    borderRadius: 8,
    overflow: 'hidden',
  },
  cardScreen: {
    flex: 1,
    backgroundColor: '#F5F5F0',
    borderWidth: 1,
    borderColor: '#EAE6DF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Common inner contents
  displayImage: {
    width: '100%',
    height: '100%',
  },
  placeholderScreen: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  placeholderText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#8E8E93',
    textAlign: 'center',
  },
  loaderContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  loaderText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B6B6B',
  },
});
