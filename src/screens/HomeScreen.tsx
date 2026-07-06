import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Switch,
  ScrollView,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchImageLibrary } from 'react-native-image-picker';
import { useRenderJob } from '../store/useRenderJob';
import { indicesToBmpBase64 } from '../modules/bmpHelper';

interface HomeScreenProps {
  onNavigateToWrite: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onNavigateToWrite }) => {
  const {
    originalImageUri,
    ditheredIndices,
    isProcessing,
    isMockMode,
    setImage,
    clearImage,
    processSelectedImage,
    setMockMode,
  } = useRenderJob();

  const handlePickImage = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        includeBase64: true,
        maxWidth: 600, // Reasonable maximum for picker performance
        maxHeight: 600,
        quality: 0.9,  // Enforces native re-encoding to JPEG, improving speed and compatibility
      },
      (response) => {
        if (response.didCancel) return;
        if (response.errorMessage) {
          console.error(response.errorMessage);
          return;
        }
        const asset = response.assets?.[0];
        if (asset?.uri && asset?.base64) {
          // Pass the base64 data to process later
          setImage(asset.uri, asset.base64);
        }
      }
    );
  };

  const handleProcessImage = async () => {
    await processSelectedImage();
  };

  const handleStartWrite = () => {
    onNavigateToWrite();
  };

  // Convert the dithered index map to a base64 BMP for rendering
  const ditheredBmpBase64 = ditheredIndices ? indicesToBmpBase64(ditheredIndices) : null;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Lumina</Text>
          <Text style={styles.subtitle}>E-Paper NFC Writer POC</Text>
        </View>

        {/* Viewport for E-Paper Tag simulation */}
        <View style={styles.previewContainer}>
          <View style={styles.tagFrame}>
            <View style={styles.tagScreen}>
              {ditheredBmpBase64 ? (
                <Image
                  source={{ uri: `data:image/bmp;base64,${ditheredBmpBase64}` }}
                  style={styles.tagImage}
                  resizeMode="stretch"
                />
              ) : originalImageUri ? (
                <Image source={{ uri: originalImageUri }} style={styles.tagImage} resizeMode="cover" />
              ) : (
                <View style={styles.placeholderTag}>
                  <Text style={styles.placeholderTagText}>No Image Selected</Text>
                  <Text style={styles.placeholderTagSubtext}>200 × 200 BWRY Tag Viewport</Text>
                </View>
              )}
            </View>
            <View style={styles.tagBezelBottom}>
              <View style={styles.bezelLogo} />
            </View>
          </View>
          <Text style={styles.previewLabel}>
            {ditheredIndices ? 'Processed 200×200 BWRY Preview' : originalImageUri ? 'Original Preview (Stretched to fit)' : 'Tag Viewport'}
          </Text>
        </View>

        {/* Configuration panel */}
        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View>
              <Text style={styles.settingTitle}>Hardware Emulation</Text>
              <Text style={styles.settingDesc}>Simulate writing without a physical tag</Text>
            </View>
            <Switch
              value={isMockMode}
              onValueChange={setMockMode}
              trackColor={{ false: '#3a3a3c', true: '#ff3b30' }}
              thumbColor={isMockMode ? '#ffcc00' : '#eaeaea'}
            />
          </View>
        </View>

        {/* Control Buttons */}
        <View style={styles.buttonContainer}>
          {!originalImageUri ? (
            <TouchableOpacity style={[styles.button, styles.primaryButton]} onPress={handlePickImage}>
              <Text style={styles.buttonText}>Pick Image from Library</Text>
            </TouchableOpacity>
          ) : (
            <>
              {isProcessing ? (
                <View style={[styles.button, styles.disabledButton, styles.row]}>
                  <ActivityIndicator color="#fff" size="small" style={{ marginRight: 10 }} />
                  <Text style={styles.buttonText}>Dithering...</Text>
                </View>
              ) : !ditheredIndices ? (
                <TouchableOpacity style={[styles.button, styles.accentButton]} onPress={handleProcessImage}>
                  <Text style={styles.buttonText}>Convert to BWRY (Dither)</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity style={[styles.button, styles.writeButton]} onPress={handleStartWrite}>
                  <Text style={styles.buttonText}>Transfer via NFC</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={clearImage}>
                <Text style={styles.buttonText}>Clear Selected Image</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121214',
  },
  scrollContainer: {
    padding: 24,
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
    marginTop: 16,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 1.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#8e8e93',
    marginTop: 4,
    fontWeight: '500',
  },
  previewContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  tagFrame: {
    width: 240,
    height: 270,
    backgroundColor: '#e5e5ea',
    borderRadius: 16,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#3a3a3c',
  },
  tagScreen: {
    width: 216,
    height: 216,
    backgroundColor: '#f2f2f7',
    borderWidth: 2,
    borderColor: '#8e8e93',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tagImage: {
    width: 216,
    height: 216,
  },
  placeholderTag: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f2f2f7',
    padding: 16,
  },
  placeholderTagText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#8e8e93',
    textAlign: 'center',
  },
  placeholderTagSubtext: {
    fontSize: 10,
    color: '#aeaeb2',
    marginTop: 4,
    textAlign: 'center',
  },
  tagBezelBottom: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bezelLogo: {
    width: 32,
    height: 6,
    backgroundColor: '#8e8e93',
    borderRadius: 3,
  },
  previewLabel: {
    fontSize: 12,
    color: '#8e8e93',
    marginTop: 12,
    fontWeight: '600',
  },
  card: {
    width: '100%',
    backgroundColor: '#1c1c1e',
    borderRadius: 12,
    padding: 16,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: '#2c2c2e',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  settingDesc: {
    fontSize: 12,
    color: '#8e8e93',
    marginTop: 2,
  },
  buttonContainer: {
    width: '100%',
    gap: 12,
  },
  button: {
    width: '100%',
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#ff3b30', // red vibrant
  },
  accentButton: {
    backgroundColor: '#ffcc00', // gold/yellow
  },
  writeButton: {
    backgroundColor: '#34c759', // green
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#48484a',
  },
  disabledButton: {
    backgroundColor: '#2c2c2e',
  },
  row: {
    flexDirection: 'row',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
});
