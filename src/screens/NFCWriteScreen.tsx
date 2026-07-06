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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRenderJob } from '../store/useRenderJob';

interface NFCWriteScreenProps {
  onNavigateBack: () => void;
}

export const NFCWriteScreen: React.FC<NFCWriteScreenProps> = ({ onNavigateBack }) => {
  const { nfcState, isMockMode, writeToTag, resetNfcState } = useRenderJob();

  // Animation values for the NFC wave effect
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pulseOpacity = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    // Start NFC write operation on mount
    writeToTag();

    return () => {
      // Clean up NFC state on unmount
      resetNfcState();
    };
  }, []);

  useEffect(() => {
    // Pulse animation logic when scanning or connecting
    let animation: Animated.CompositeAnimation | null = null;
    if (nfcState.status === 'scanning' || nfcState.status === 'connecting') {
      pulseAnim.setValue(1);
      pulseOpacity.setValue(0.6);
      
      animation = Animated.loop(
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
      animation.start();
    } else {
      pulseAnim.setValue(1);
      pulseOpacity.setValue(0.6);
    }

    return () => {
      if (animation) animation.stop();
    };
  }, [nfcState.status]);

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
        return '#ffcc00'; // yellow
      default:
        return '#ff9500'; // orange
    }
  };

  const renderStatusIcon = () => {
    const statusColor = getStatusColor();
    switch (nfcState.status) {
      case 'success':
        return (
          <View style={[styles.statusRing, { borderColor: statusColor }]}>
            <Text style={[styles.statusSymbol, { color: statusColor }]}>✓</Text>
          </View>
        );
      case 'failure':
        return (
          <View style={[styles.statusRing, { borderColor: statusColor }]}>
            <Text style={[styles.statusSymbol, { color: statusColor }]}>✗</Text>
          </View>
        );
      case 'transmitting':
        return (
          <View style={[styles.statusRing, { borderColor: statusColor }]}>
            <ActivityIndicator size="large" color={statusColor} />
          </View>
        );
      default:
        return (
          <View style={styles.animationWrapper}>
            {/* Pulsing NFC Waves */}
            <Animated.View
              style={[
                styles.pulseWave,
                {
                  transform: [{ scale: pulseAnim }],
                  opacity: pulseOpacity,
                  borderColor: statusColor,
                },
              ]}
            />
            <View style={[styles.statusRing, { borderColor: statusColor, backgroundColor: '#1c1c1e' }]}>
              <Text style={[styles.statusSymbol, { color: statusColor, fontSize: 28 }]}>🛜</Text>
            </View>
          </View>
        );
    }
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
      <StatusBar barStyle="light-content" />
      <View style={styles.content}>
        
        {/* Mock Mode Tag Indicator */}
        {isMockMode && (
          <View style={styles.mockBadge}>
            <Text style={styles.mockBadgeText}>EMULATED HARDWARE ACTIVE</Text>
          </View>
        )}

        {/* Action / Animation Area */}
        <View style={styles.centerContainer}>
          {renderStatusIcon()}
          
          <Text style={styles.headline}>{getStatusHeadline()}</Text>
          <Text style={styles.description}>{getStatusDescription()}</Text>

          {/* Progress Bar (Visible during transmit) */}
          {nfcState.status === 'transmitting' && (
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${nfcState.progress * 100}%` }]} />
            </View>
          )}
        </View>

        {/* Footer controls */}
        <View style={styles.footer}>
          {nfcState.status === 'failure' && (
            <TouchableOpacity style={[styles.button, styles.retryButton]} onPress={handleRetry}>
              <Text style={styles.buttonText}>Retry Transfer</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={onNavigateBack}>
            <Text style={styles.buttonText}>
              {nfcState.status === 'success' ? 'Back to Editor' : 'Cancel'}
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
    backgroundColor: '#121214',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  mockBadge: {
    backgroundColor: '#3a3a3c',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#ffcc00',
  },
  mockBadgeText: {
    color: '#ffcc00',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  animationWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 160,
    height: 160,
    marginBottom: 40,
  },
  pulseWave: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    backgroundColor: 'transparent',
  },
  statusRing: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  statusSymbol: {
    fontSize: 48,
    fontWeight: '700',
  },
  headline: {
    fontSize: 24,
    fontWeight: '800',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: '#8e8e93',
    textAlign: 'center',
    paddingHorizontal: 32,
    lineHeight: 20,
  },
  progressBarBg: {
    width: '70%',
    height: 6,
    backgroundColor: '#2c2c2e',
    borderRadius: 3,
    marginTop: 24,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#ffcc00',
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
    backgroundColor: '#ff3b30',
  },
  cancelButton: {
    backgroundColor: '#1c1c1e',
    borderWidth: 1.5,
    borderColor: '#48484a',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
});
