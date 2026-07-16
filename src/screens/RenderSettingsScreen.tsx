import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  StatusBar,
  ScrollView,
  Switch,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRenderJob } from '../store/useRenderJob';
import { indicesToBmpBase64 } from '../modules/bmpHelper';
import { DEVICE_PROFILES } from '../constants/tagProfile';
import { DevicePreview } from '../components/DevicePreview';

interface RenderSettingsScreenProps {
  onNavigateBack: () => void;
  onNavigateToWrite: () => void;
}

export const RenderSettingsScreen: React.FC<RenderSettingsScreenProps> = ({
  onNavigateBack,
  onNavigateToWrite,
}) => {
  const {
    ditheredIndices,
    isProcessing,
    isMockMode,
    brightness,
    contrast,
    setMockMode,
    setBrightness,
    setContrast,
    processSelectedImage,
    setScreen,
    selectedDeviceId,
    setSelectedDeviceId,
  } = useRenderJob();

  // Helper to adjust rendering values and reprocess the image
  const adjustSetting = async (type: 'brightness' | 'contrast', val: number) => {
    if (type === 'brightness') {
      const nextVal = Math.min(100, Math.max(0, brightness + val));
      setBrightness(nextVal);
    } else {
      const nextVal = Math.min(100, Math.max(0, contrast + val));
      setContrast(nextVal);
    }
    // Re-run dithering with modified parameters
    await processSelectedImage();
  };

  const activeDevice = DEVICE_PROFILES.find((p) => p.id === selectedDeviceId) || DEVICE_PROFILES[0];

  // Convert the dithered index map to a base64 BMP for rendering
  const ditheredBmpBase64 = ditheredIndices ? indicesToBmpBase64(ditheredIndices, activeDevice.width, activeDevice.height) : null;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAF6F0" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onNavigateBack} style={styles.backButton}>
          <Text style={styles.headerIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Render Settings</Text>
        <View style={styles.placeholderIcon} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Mockup Preview Frame */}
        <View style={styles.previewContainer}>
          <DevicePreview
            device={activeDevice}
            ditheredBmpBase64={ditheredBmpBase64}
            originalImageUri={null}
            isProcessing={isProcessing}
          />
          <Text style={styles.previewLabel}>BWRY (4-Color) E-Ink Simulated Display</Text>
        </View>

        {/* Device Profile Selector */}
        {DEVICE_PROFILES.length > 1 && (
          <View style={styles.panelCard}>
            <Text style={styles.panelTitle}>Target Device Profile</Text>
            <View style={styles.deviceSelectorContainer}>
              {DEVICE_PROFILES.map((profile) => {
                const isSelected = profile.id === selectedDeviceId;
                return (
                  <TouchableOpacity
                    key={profile.id}
                    style={[
                      styles.deviceSelectorBtn,
                      isSelected && styles.deviceSelectorBtnActive,
                    ]}
                    onPress={async () => {
                      setSelectedDeviceId(profile.id);
                      // Yield to state change and re-process image
                      setTimeout(async () => {
                        await processSelectedImage();
                      }, 0);
                    }}
                  >
                    <Text
                      style={[
                        styles.deviceSelectorText,
                        isSelected && styles.deviceSelectorTextActive,
                      ]}
                    >
                      {profile.name.replace('NFC E-INK ', '')}
                    </Text>
                    <Text
                      style={[
                        styles.deviceSizeText,
                        isSelected && styles.deviceSizeTextActive,
                      ]}
                    >
                      {profile.width} × {profile.height}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* Adjustments Panel */}
        <View style={styles.panelCard}>
          <Text style={styles.panelTitle}>Image Adjustments</Text>
          
          {/* Contrast */}
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Contrast</Text>
              <Text style={styles.settingValue}>{contrast}%</Text>
            </View>
            <View style={styles.adjustBtns}>
              <TouchableOpacity onPress={() => adjustSetting('contrast', -10)} style={styles.adjustBtn}>
                <Text style={styles.adjustBtnText}>-</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => adjustSetting('contrast', 10)} style={styles.adjustBtn}>
                <Text style={styles.adjustBtnText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Brightness */}
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Brightness</Text>
              <Text style={styles.settingValue}>{brightness}%</Text>
            </View>
            <View style={styles.adjustBtns}>
              <TouchableOpacity onPress={() => adjustSetting('brightness', -10)} style={styles.adjustBtn}>
                <Text style={styles.adjustBtnText}>-</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => adjustSetting('brightness', 10)} style={styles.adjustBtn}>
                <Text style={styles.adjustBtnText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Emulation Config */}
        <View style={styles.panelCard}>
          <View style={styles.emulationRow}>
            <View style={styles.emulationInfo}>
              <Text style={styles.panelTitle}>Hardware Emulation</Text>
              <Text style={styles.emulationDesc}>Simulate NFC writing without physical tag</Text>
            </View>
            <Switch
              value={isMockMode}
              onValueChange={setMockMode}
              trackColor={{ false: '#EAE6DF', true: '#131313' }}
              thumbColor={isMockMode ? '#FAF6F0' : '#FFFFFF'}
            />
          </View>
        </View>

        {/* Simulated Tag Errors (Testing) */}
        <View style={styles.panelCard}>
          <Text style={styles.panelTitle}>Simulated Tag Alerts (Testing)</Text>
          <View style={styles.testButtonsRow}>
            <TouchableOpacity
              onPress={() => setScreen('unsupported_tag')}
              style={[styles.testBtn, { backgroundColor: '#FADBD8', borderColor: '#F1948A' }]}
            >
              <Text style={[styles.testBtnText, { color: '#C0392B' }]}>🚫 Unsupported Tag</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={() => setScreen('connection_lost')}
              style={[styles.testBtn, { backgroundColor: '#FCF3CF', borderColor: '#F7DC6F' }]}
            >
              <Text style={[styles.testBtnText, { color: '#D35400' }]}>⚠️ Connection Lost</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Navigation Action Buttons */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity onPress={onNavigateToWrite} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>Transfer via NFC</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onNavigateBack} style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>Recrop Image</Text>
          </TouchableOpacity>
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
    padding: 24,
    alignItems: 'center',
  },
  previewContainer: {
    alignItems: 'center',
    marginBottom: 36,
  },
  keychainBezel: {
    width: 200,
    height: 230,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#EAE6DF',
    padding: 12,
    alignItems: 'center',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  keychainLoop: {
    width: 24,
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
    borderWidth: 1,
    borderColor: '#FAF6F0',
    borderRadius: 12,
    overflow: 'hidden',
  },
  keychainScreen: {
    flex: 1,
    backgroundColor: '#F5F5F0',
    borderWidth: 1.5,
    borderColor: '#EAE6DF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  keychainImage: {
    width: '100%',
    height: '100%',
  },
  loaderContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  loaderText: {
    marginTop: 8,
    fontSize: 12,
    color: '#8E8E93',
  },
  placeholderScreen: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  placeholderText: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
  },
  previewLabel: {
    fontSize: 12,
    color: '#6B6B6B',
    fontWeight: '600',
    marginTop: 16,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  panelCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EAE6DF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  deviceSelectorContainer: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
  },
  deviceSelectorBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#EAE6DF',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deviceSelectorBtnActive: {
    borderColor: '#131313',
    backgroundColor: '#131313',
  },
  deviceSelectorText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#6B6B6B',
    textAlign: 'center',
  },
  deviceSelectorTextActive: {
    color: '#FFFFFF',
  },
  deviceSizeText: {
    fontSize: 9,
    color: '#8E8E93',
    marginTop: 2,
    fontWeight: '500',
  },
  deviceSizeTextActive: {
    color: '#EAE6DF',
  },
  panelTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#131313',
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#FAF6F0',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  settingLabel: {
    fontSize: 14,
    color: '#6B6B6B',
    fontWeight: '500',
  },
  settingValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#131313',
  },
  adjustBtns: {
    flexDirection: 'row',
    gap: 8,
  },
  adjustBtn: {
    width: 32,
    height: 32,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#EAE6DF',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  adjustBtnText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#131313',
  },
  emulationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  emulationInfo: {
    flex: 1,
    marginRight: 16,
  },
  emulationDesc: {
    fontSize: 12,
    color: '#6B6B6B',
    marginTop: 2,
  },
  testButtonsRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  testBtn: {
    flex: 1,
    borderWidth: 1,
    height: 48,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  testBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  actionsContainer: {
    width: '100%',
    gap: 12,
    marginTop: 16,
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
