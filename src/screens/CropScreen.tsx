import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  StatusBar,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRenderJob } from '../store/useRenderJob';
import { DEVICE_PROFILES } from '../constants/tagProfile';


interface CropScreenProps {
  onNavigateBack: () => void;
  onNavigateToSettings: () => void;
}

export const CropScreen: React.FC<CropScreenProps> = ({
  onNavigateBack,
  onNavigateToSettings,
}) => {
  const {
    originalImageUri,
    zoom,
    rotation,
    setZoom,
    setRotation,
    processSelectedImage,
    selectedDeviceId,
  } = useRenderJob();

  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  const profile = DEVICE_PROFILES.find((p) => p.id === selectedDeviceId) || DEVICE_PROFILES[0];
  const deviceAspectRatio = profile.width / profile.height;

  // Dynamically compute maxDimension to fit nicely within viewport height and width
  const maxDimension = isLandscape
    ? Math.min(width * 0.4, height - 120)
    : Math.min(width - 48, height * 0.45);

  let cropBoxWidth = maxDimension;
  let cropBoxHeight = maxDimension;

  if (deviceAspectRatio > 1) {
    // Wide device, e.g. badge
    cropBoxHeight = maxDimension / deviceAspectRatio;
  } else {
    // Tall or square device
    cropBoxWidth = maxDimension * deviceAspectRatio;
  }

  const dynamicCropBoxStyle = {
    width: cropBoxWidth,
    height: cropBoxHeight,
  };

  const handleRotate = () => {
    setRotation((rotation + 90) % 360);
  };

  const handleReset = () => {
    setZoom(1.0);
    setRotation(0);
  };

  const handleConfirm = async () => {
    // Triggers the background image pipeline processing with current crop settings
    await processSelectedImage();
    onNavigateToSettings();
  };

  const adjustZoom = (amount: number) => {
    const nextZoom = Math.min(3.0, Math.max(1.0, zoom + amount));
    setZoom(parseFloat(nextZoom.toFixed(2)));
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAF6F0" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onNavigateBack} style={styles.backButton}>
          <Text style={styles.headerIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Crop Image</Text>
        <TouchableOpacity onPress={handleReset} style={styles.resetButton}>
          <Text style={styles.resetText}>Reset</Text>
        </TouchableOpacity>
      </View>

      {/* Main Container wrapping Viewport and Controls */}
      <View style={isLandscape ? styles.mainLandscapeContainer : styles.mainPortraitContainer}>
        {/* Main Viewport */}
        <View style={styles.viewportContainer}>
          {/* Dimmed Background */}
          {originalImageUri && (
            <Image
              source={{ uri: originalImageUri }}
              style={[styles.dimmedBg, { opacity: 0.25 }]}
              blurRadius={10}
            />
          )}

          {/* Crop Area Box */}
          <View style={[styles.cropBox, dynamicCropBoxStyle]}>
            {originalImageUri ? (
              <View style={styles.imageClip}>
                <Image
                  source={{ uri: originalImageUri }}
                  style={[
                    styles.cropImage,
                    {
                      transform: [
                        { scale: zoom },
                        { rotate: `${rotation}deg` },
                      ],
                    },
                  ]}
                  resizeMode="cover"
                />
              </View>
            ) : (
              <View style={styles.placeholderBox}>
                <Text style={styles.placeholderText}>No image selected</Text>
              </View>
            )}

            {/* Rule of Thirds Grid Overlay */}
            <View style={styles.gridOverlay} pointerEvents="none">
              <View style={styles.gridRow}>
                <View style={styles.gridCell} />
                <View style={styles.gridCell} />
                <View style={styles.gridCell} />
              </View>
              <View style={styles.gridRow}>
                <View style={styles.gridCell} />
                <View style={styles.gridCell} />
                <View style={styles.gridCell} />
              </View>
              <View style={styles.gridRow}>
                <View style={styles.gridCell} />
                <View style={styles.gridCell} />
                <View style={styles.gridCell} />
              </View>
            </View>

            {/* L-shaped corner indicators */}
            <View style={[styles.corner, styles.cornerTL]} pointerEvents="none" />
            <View style={[styles.corner, styles.cornerTR]} pointerEvents="none" />
            <View style={[styles.corner, styles.cornerBL]} pointerEvents="none" />
            <View style={[styles.corner, styles.cornerBR]} pointerEvents="none" />
          </View>
        </View>

        {/* Controls */}
        <View style={isLandscape ? styles.controlsLandscapeContainer : styles.controlsContainer}>
          {/* Zoom Slider */}
          <View style={styles.sliderRow}>
            <TouchableOpacity onPress={() => adjustZoom(-0.25)} style={styles.zoomBtn}>
              <Text style={styles.zoomBtnText}>-</Text>
            </TouchableOpacity>

            <View style={styles.sliderTrackContainer}>
              <Text style={styles.zoomValueLabel}>Zoom: {Math.round(zoom * 100)}%</Text>
              <View style={styles.customTrack}>
                <View style={[styles.customFill, { width: `${((zoom - 1) / 2) * 100}%` }]} />
              </View>
            </View>

            <TouchableOpacity onPress={() => adjustZoom(0.25)} style={styles.zoomBtn}>
              <Text style={styles.zoomBtnText}>+</Text>
            </TouchableOpacity>
          </View>

          {/* Rotate Button */}
          <View style={styles.actionRow}>
            <TouchableOpacity onPress={handleRotate} style={styles.secondaryButton}>
              <Text style={styles.btnIcon}>🔄</Text>
              <Text style={styles.secondaryButtonText}>Rotate 90°</Text>
            </TouchableOpacity>
          </View>

          {/* Primary Actions */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity onPress={handleConfirm} style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>Confirm Crop</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={onNavigateBack} style={styles.cancelButton}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF6F0',
  },
  mainPortraitContainer: {
    flex: 1,
    flexDirection: 'column',
  },
  mainLandscapeContainer: {
    flex: 1,
    flexDirection: 'row',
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
  resetButton: {
    padding: 8,
  },
  resetText: {
    fontSize: 14,
    color: '#131313',
    fontWeight: '600',
  },
  viewportContainer: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  dimmedBg: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  cropBox: {
    width: 300,
    height: 300,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    position: 'relative',
    backgroundColor: '#131313',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  imageClip: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
  cropImage: {
    width: '100%',
    height: '100%',
  },
  placeholderBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    color: '#8E8E93',
  },
  gridOverlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 2,
  },
  gridRow: {
    flex: 1,
    flexDirection: 'row',
  },
  gridCell: {
    flex: 1,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  corner: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderColor: '#FFFFFF',
    zIndex: 3,
  },
  cornerTL: {
    top: -2,
    left: -2,
    borderTopWidth: 3,
    borderLeftWidth: 3,
  },
  cornerTR: {
    top: -2,
    right: -2,
    borderTopWidth: 3,
    borderRightWidth: 3,
  },
  cornerBL: {
    bottom: -2,
    left: -2,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
  },
  cornerBR: {
    bottom: -2,
    right: -2,
    borderBottomWidth: 3,
    borderRightWidth: 3,
  },
  controlsContainer: {
    backgroundColor: '#FAF6F0',
    padding: 24,
    borderTopWidth: 1,
    borderTopColor: '#EAE6DF',
  },
  controlsLandscapeContainer: {
    backgroundColor: '#FAF6F0',
    padding: 24,
    borderLeftWidth: 1,
    borderLeftColor: '#EAE6DF',
    width: 320,
    justifyContent: 'center',
  },
  sliderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  zoomBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EAE6DF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomBtnText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#131313',
  },
  sliderTrackContainer: {
    flex: 1,
    alignItems: 'center',
  },
  zoomValueLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B6B6B',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  customTrack: {
    width: '100%',
    height: 4,
    backgroundColor: '#EAE6DF',
    borderRadius: 2,
    position: 'relative',
  },
  customFill: {
    height: '100%',
    backgroundColor: '#131313',
    borderRadius: 2,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 24,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EAE6DF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 8,
  },
  btnIcon: {
    fontSize: 16,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#131313',
  },
  buttonContainer: {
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
  cancelButton: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EAE6DF',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  cancelButtonText: {
    color: '#131313',
    fontSize: 16,
    fontWeight: '700',
  },
});
