import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  ScrollView,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRenderJob, RecentDesign } from '../store/useRenderJob';
import { indicesToBmpBase64 } from '../modules/bmpHelper';

interface HomeScreenProps {
  onNavigateToSelectImage: () => void;
  onNavigateToWrite: () => void;
}

// Preset designs for the "Recent Designs" carousel
const RECENT_DESIGNS_PRESETS: RecentDesign[] = [
  {
    id: 'mountain',
    title: 'Mountain Hike',
    date: '2d ago',
    // High-contrast, dithered-looking preset images
    imageBase64: '',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBEQpUisa09cc0BPgo2ufqUoYfUQsdXvZXvk43_MrwOi9Je2moCBDYjqamMggcuEGz61LXAmYlYt_QDKtNdSrRtSHSRakwq081zpQsn5eYmrciiRBGCmRaXLGu3rkSmq9ckZS2OSNvj6b6-yvx4RNrOEwWMTbYouVvYwbi8LKVOxYPE4qleivBWe3M8QBujJc24kKWzj0zREI5yFUJPTuKw_5Jn7IOm8nYjWlcSJDo-mhEB7M31MsESMVFPiKExu2MYV0pjYunfJFse',
    ditheredIndices: [],
  },
  {
    id: 'sunrise',
    title: 'Sunrise',
    date: '5d ago',
    imageBase64: '',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCbMamcRWETGF2UaYdYkco3EFmjyiZggBxXU5GSz1bHKzLe2URP7PwDdpneo7gluYbRMfJgjPsP_gSDydUG5VAAOAoQZsHoS7qFRAswXHE-vCS31ez6HCo3pWlRVkWCOWcX_wmQVetbFiPHup5Li6V6EIclMQE0dr5saFjHpdADulmSwOCFgLjr_RMOlHoviM-jkWE6MiaAWqjzMjQW30Rv_IhnHK1cmSoJYsYVR_emhanSF8gitDWOwViz5_OWJseRnNZVwaqck13p',
    ditheredIndices: [],
  },
  {
    id: 'fern',
    title: 'Fern Pattern',
    date: '1w ago',
    imageBase64: '',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDbKbThXIw1DuaaTZhrWY5B2R7Xnh3VirEpR_ov9Mp-akcCSisC1pNalB06u4fCZW6Zk5NjKd6SkZkvxPtx7E66p8a4cT0oAMm0NNLwwph2fKBjVYSQV1XZ-qTW2px3WyvPh6Q1rt3rJ-mtRnsWisJmtv8AjhxFUDo2dvkejhjD6FseV0q6iPX9STuL6CJ2-4F4hwkQ_XPJWwJ4ttCRZuz0m0UXmDgLsL6FAbDP9Ie5VOWFOcp-wkKl3LbXpwUncwbrsN4GHABrJ_3r',
    ditheredIndices: [],
  },
];

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigateToSelectImage,
  onNavigateToWrite,
}) => {
  const {
    originalImageUri,
    ditheredIndices,
    setImage,
    processSelectedImage,
  } = useRenderJob();

  const [sampleImageIndex, setSampleImageIndex] = React.useState(0);

  React.useEffect(() => {
    if (originalImageUri) return;

    const interval = setInterval(() => {
      setSampleImageIndex((prev) => (prev + 1) % RECENT_DESIGNS_PRESETS.length);
    }, 800);

    return () => clearInterval(interval);
  }, [originalImageUri]);

  // If we have dithered indices, render them, otherwise render original or placeholder
  const ditheredBmpBase64 = ditheredIndices ? indicesToBmpBase64(ditheredIndices) : null;

  // Let user tap a recent design to load it into active workspace
  const handleSelectRecentDesign = async (design: any) => {
    try {
      const response = await fetch(design.url);
      const blob = await response.blob();
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64data = reader.result as string;
        const base64Clean = base64data.split(',')[1];
        setImage(design.url, base64Clean);
        // Automatically process and stay on home screen to view it inside active viewport
        await processSelectedImage();
      };
      reader.readAsDataURL(blob);
    } catch (err) {
      console.error('Failed to load recent design:', err);
    }
  };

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
          <Text style={styles.statusLabel}>NFC E-INK KEYCHAIN</Text>
        </View>

        {/* E-Paper Mockup Container */}
        <View style={styles.mockupContainer}>
          <View style={styles.keychainBezel}>
            <View style={styles.keychainLoop} />
            <View style={styles.keychainScreenBorder}>
              <View style={styles.keychainScreen}>
                {ditheredBmpBase64 ? (
                  <Image
                    source={{ uri: `data:image/bmp;base64,${ditheredBmpBase64}` }}
                    style={styles.keychainImage}
                    resizeMode="stretch"
                  />
                ) : originalImageUri ? (
                  <Image
                    source={{ uri: originalImageUri }}
                    style={styles.keychainImage}
                    resizeMode="cover"
                  />
                ) : (
                  <Image
                    source={{ uri: RECENT_DESIGNS_PRESETS[sampleImageIndex].url }}
                    style={styles.keychainImage}
                    resizeMode="cover"
                  />
                )}
              </View>
            </View>
          </View>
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
          
          {ditheredIndices ? (
            <TouchableOpacity style={styles.transferBtn} onPress={onNavigateToWrite}>
              <Text style={styles.transferBtnText}>Transfer via NFC Now</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.hintContainer}>
              <View style={styles.pulsingRing} />
              <Text style={styles.hintText}>Hold your phone to the tag to write</Text>
            </View>
          )}
        </View>

        {/* Recent Designs */}
        <View style={styles.recentContainer}>
          <Text style={styles.recentHeader}>Recent Designs</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.carouselContainer}
          >
            {RECENT_DESIGNS_PRESETS.map((design) => (
              <TouchableOpacity
                key={design.id}
                style={styles.designCard}
                onPress={() => handleSelectRecentDesign(design)}
              >
                <View style={styles.designImageWrapper}>
                  <Image source={{ uri: design.url }} style={styles.designImage} />
                </View>
                <View style={styles.designFooter}>
                  <Text style={styles.designTitle} numberOfLines={1}>
                    {design.title}
                  </Text>
                  <Text style={styles.designDate}>{design.date}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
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
  keychainBezel: {
    width: 210,
    height: 240,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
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
  keychainImage: {
    width: '100%',
    height: '100%',
  },
  placeholderScreen: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  placeholderTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#8E8E93',
    textAlign: 'center',
  },
  placeholderDesc: {
    fontSize: 11,
    color: '#AEAEB2',
    marginTop: 4,
    textAlign: 'center',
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
  transferBtn: {
    width: '80%',
    height: 50,
    backgroundColor: '#34c759',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  transferBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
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
  recentContainer: {
    width: '100%',
    borderTopWidth: 1,
    borderTopColor: '#EAE6DF',
    paddingTop: 28,
  },
  recentHeader: {
    fontSize: 14,
    fontWeight: '700',
    color: '#131313',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 16,
  },
  carouselContainer: {
    gap: 16,
    paddingRight: 16,
  },
  designCard: {
    width: 150,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EAE6DF',
    borderRadius: 12,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  designImageWrapper: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#F5F5F0',
    borderWidth: 1,
    borderColor: '#EAE6DF',
  },
  designImage: {
    width: '100%',
    height: '100%',
  },
  designFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    gap: 4,
  },
  designTitle: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: '#131313',
  },
  designDate: {
    fontSize: 10,
    color: '#8E8E93',
  },
});
