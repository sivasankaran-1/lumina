import React, { useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
  Easing,
  StatusBar,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRenderJob } from '../store/useRenderJob';

interface NFCWriteScreenProps {
  onNavigateBack: () => void;
}

export const NFCWriteScreen: React.FC<NFCWriteScreenProps> = ({ onNavigateBack }) => {
  const { nfcState, isMockMode, writeToTag, resetNfcState, setScreen } = useRenderJob();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  // Animation values for the NFC wave effect
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pulseOpacity = useRef(new Animated.Value(0.6)).current;
  const isAnimatingRef = useRef(false);
  const animationRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    // Start NFC write operation on mount
    writeToTag();

    return () => {
      // Clean up NFC state on unmount
      resetNfcState();
    };
  }, [writeToTag, resetNfcState]);

  useEffect(() => {
    const shouldAnimate = nfcState.status === 'scanning' || nfcState.status === 'connecting';

    if (shouldAnimate) {
      if (!isAnimatingRef.current) {
        isAnimatingRef.current = true;
        pulseAnim.setValue(1);
        pulseOpacity.setValue(0.6);

        animationRef.current = Animated.loop(
          Animated.parallel([
            Animated.timing(pulseAnim, {
              toValue: 2.2,
              duration: 1800,
              easing: Easing.out(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(pulseOpacity, {
              toValue: 0,
              duration: 1800,
              easing: Easing.out(Easing.ease),
              useNativeDriver: true,
            }),
          ])
        );
        animationRef.current.start();
      }
    } else {
      if (isAnimatingRef.current) {
        isAnimatingRef.current = false;
        if (animationRef.current) {
          animationRef.current.stop();
          animationRef.current = null;
        }
        pulseAnim.setValue(1);
        pulseOpacity.setValue(0.6);
      }
    }

    return () => {
      if (animationRef.current) {
        animationRef.current.stop();
        animationRef.current = null;
      }
    };
  }, [nfcState.status, pulseAnim, pulseOpacity]);

  const handleRetry = () => {
    writeToTag();
  };

  const getStatusColor = () => {
    switch (nfcState.status) {
      case 'success':
        return '#34c759'; // green
      case 'failure':
        return '#ff3b30'; // red
      case 'transmitting':
        return '#ffcc00'; // yellow/gold
      default:
        return '#131313'; // deep charcoal
    }
  };

  const renderStatusIcon = () => {
    const statusColor = getStatusColor();
    const showPulse = nfcState.status === 'scanning' || nfcState.status === 'connecting';

    return (
      <View style={[styles.animationWrapper, isLandscape && styles.animationWrapperLandscape]}>
        {showPulse && (
          <Animated.View
            style={[
              styles.pulseWave,
              isLandscape && styles.pulseWaveLandscape,
              {
                transform: [{ scale: pulseAnim }],
                opacity: pulseOpacity,
                borderColor: '#131313',
              },
            ]}
          />
        )}
        <View
          style={[
            styles.statusRing,
            isLandscape && styles.statusRingLandscape,
            {
              borderColor:
                nfcState.status === 'scanning' || nfcState.status === 'connecting'
                  ? '#EAE6DF'
                  : statusColor,
              backgroundColor: '#FFFFFF',
            },
          ]}
        >
          {nfcState.status === 'success' && (
            <Text style={[styles.statusSymbol, isLandscape && styles.statusSymbolLandscape, { color: statusColor }]}>✓</Text>
          )}
          {nfcState.status === 'failure' && (
            <Text style={[styles.statusSymbol, isLandscape && styles.statusSymbolLandscape, { color: statusColor }]}>✗</Text>
          )}
          {nfcState.status === 'transmitting' && (
            <ActivityIndicator size={isLandscape ? "small" : "large"} color={statusColor} />
          )}
          {(nfcState.status === 'scanning' || nfcState.status === 'connecting') && (
            <Text style={[styles.radioIcon, isLandscape && styles.radioIconLandscape]}>🛜</Text>
          )}
        </View>
      </View>
    );
  };

  const getStatusHeadline = () => {
    switch (nfcState.status) {
      case 'scanning':
        return 'Ready to Transfer';
      case 'connecting':
        return 'Connecting to Tag...';
      case 'transmitting':
        return 'Writing Image Data...';
      case 'success':
        return 'Transfer Complete!';
      case 'failure':
        return 'Transfer Failed';
      default:
        return 'Preparing NFC...';
    }
  };

  const getStatusDescription = () => {
    switch (nfcState.status) {
      case 'scanning':
        return isMockMode
          ? 'Hold tag simulation: polling device...'
          : 'Hold your device close to the e-paper NFC tag.';
      case 'connecting':
        return 'NFC tag detected. Aligning connection parameters...';
      case 'transmitting':
        return `Writing byte-plane payload... ${Math.round(nfcState.progress * 100)}%`;
      case 'success':
        return 'Image buffer written successfully. E-paper display is refreshing.';
      case 'failure':
        return nfcState.errorMessage || 'An error occurred during NFC transmission.';
      default:
        return 'Setting up radio parameters...';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAF6F0" />
      <View style={styles.content}>
        
        {/* Mock Mode Tag Indicator */}
        {isMockMode ? (
          <View style={styles.mockBadge}>
            <Text style={styles.mockBadgeText}>EMULATED HARDWARE ACTIVE</Text>
          </View>
        ) : (
          <View style={styles.headerSpacer} />
        )}

        {/* Action / Animation Area */}
        <View style={styles.centerContainer}>
          {renderStatusIcon()}
          
          <View style={[styles.textContainer, isLandscape && styles.textContainerLandscape]}>
            <Text style={[styles.headline, isLandscape && styles.headlineLandscape]}>{getStatusHeadline()}</Text>
            <Text style={[styles.description, isLandscape && styles.descriptionLandscape]}>{getStatusDescription()}</Text>
          </View>

          {/* Progress Bar (Always rendered to prevent layout shifting, visible only during transmit) */}
          <View style={[styles.progressBarBg, { opacity: nfcState.status === 'transmitting' ? 1 : 0 }]}>
            <View style={[styles.progressBarFill, { width: `${nfcState.progress * 100}%` }]} />
          </View>
        </View>

        {/* Footer controls */}
        <View style={styles.footer}>
          {nfcState.status === 'failure' && (
            <TouchableOpacity style={[styles.button, styles.retryButton]} onPress={handleRetry}>
              <Text style={styles.retryButtonText}>Retry Transfer</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={() => {
              if (nfcState.status === 'success') {
                setScreen('home');
              } else {
                onNavigateBack();
              }
            }}
          >
            <Text style={styles.cancelButtonText}>
              {nfcState.status === 'success' ? 'Back to Home' : 'Cancel'}
            </Text>
          </TouchableOpacity>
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
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerSpacer: {
    height: 30,
  },
  mockBadge: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#D9B356',
  },
  mockBadgeText: {
    color: '#D9B356',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    position: 'relative',
  },
  textContainer: {
    height: 90,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  textContainerLandscape: {
    height: 70,
  },
  animationWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 160,
    height: 160,
    marginBottom: 40,
  },
  animationWrapperLandscape: {
    width: 100,
    height: 100,
    marginBottom: 12,
  },
  pulseWave: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    backgroundColor: 'transparent',
  },
  pulseWaveLandscape: {
    width: 70,
    height: 70,
    borderRadius: 35,
  },
  statusRing: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statusRingLandscape: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 3,
  },
  statusSymbol: {
    fontSize: 48,
    fontWeight: '700',
  },
  statusSymbolLandscape: {
    fontSize: 32,
  },
  radioIcon: {
    fontSize: 32,
    color: '#131313',
  },
  radioIconLandscape: {
    fontSize: 24,
  },
  headline: {
    fontSize: 24,
    fontWeight: '800',
    color: '#131313',
    textAlign: 'center',
    marginBottom: 12,
  },
  headlineLandscape: {
    fontSize: 18,
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: '#6B6B6B',
    textAlign: 'center',
    paddingHorizontal: 32,
    lineHeight: 20,
    fontWeight: '500',
  },
  descriptionLandscape: {
    fontSize: 12,
    lineHeight: 16,
  },
  progressBarBg: {
    width: '70%',
    height: 6,
    backgroundColor: '#EAE6DF',
    borderRadius: 3,
    position: 'absolute',
    bottom: 20,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#131313',
  },
  footer: {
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
  retryButton: {
    backgroundColor: '#131313',
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  cancelButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#EAE6DF',
  },
  cancelButtonText: {
    color: '#131313',
    fontSize: 16,
    fontWeight: '700',
  },
});
