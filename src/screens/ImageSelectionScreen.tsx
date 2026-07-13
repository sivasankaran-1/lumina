import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  ScrollView,
  StatusBar,
  Alert,
  PermissionsAndroid,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { useRenderJob } from '../store/useRenderJob';

interface ImageSelectionScreenProps {
  onNavigateBack: () => void;
  onNavigateToCrop: () => void;
}

const PRESET_PHOTOS = [
  {
    id: 'mushroom',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA9CLtsA59yuZUlMJNMaH4v1HbUKdIYvKD-9SfnVhnj0cxfWpchSgBNioxfqUS71n6vwPrrpdD4zfkuiDl2xzpkeRrl2WpSjj16GYzBe2t5EuucyeUiu03Bzr-n2elxF7P57acYwJTyyTSvc3pAZDo_zA9hxSrGeIaS56_u3JGhIJQoslNWlGTJNDNfq9CfV-pt-xTSmSlEIXmQhnOobTRJQlm8_jPUJqhzVW3l4AmLk1acZlLdtPr2KL06UTvPTqmhgZduzDGV2bvw',
  },
  {
    id: 'architecture',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC7axGoCVDU1CtvH0CGKtl5aacjLIfwsKAB6-mpfN1zA3DBXghNK-PSzCJKajtWs9j9bGm4EFI1xJOp1PeTKV0OsrQ3Zd8dHWFs2jyGzSwCzxfuEcSBeDUeNJLrzptjoPIjoAIPrep30g_EbSOPmLH9Adf8k3kOOn-nanbo-yM7mpvSyJ4K49rD1lC-s8FGsEyiL8_7F1iH1JfrOCEr5n_rQUbGIfRQ0cN_oOddFU5iqH3o4t9k2mVbfgbxVqnv5v9mWvyitWbRBUMB',
  },
  {
    id: 'fluid',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAsXdCKhuLnz9MLMcv-BmK7sFkD0vSHidrliKuiix8IR4JdgvYGu1lM5PNiCeaSthn18bP5n6sirvNNigYM1rsW3mi0iC_Kihv2vRr_MfXS-xV_qTAqkmYXTRub0_hXEWggUfzKnVDybAxTajYC9VeLvGrxwDAJJcGLo-XB8S9sHkcJwrBz41RSuBJRK_CKfLBRrPeD54AvZtCFVPmlEiev42xdqeRJVCvNYxz5oPJoJzY4NakxmzoiJNIZSJzNFZSSEsbhcZgE6Dtx',
  },
  {
    id: 'circuits',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD7grPdUxAWbpIaZOigDzD0U1P_V_ftqCgQ_aEMm92irhuQ1MCEI6lEQMKhKPMj4b2iD_XGwncAjRRSj9s9dukHU5NgiPgifrmJfequVtVee2fKof0RIkDbfpBtmg_Dulu_pW2LQzhdfg2Tr1zot_50wU3s5JEQxiOm3LdPnHXWDIg6usrA_bQ0_g_Pfs27JR8cORtyIgftnFQUekrBqTCpsPsXsPlaB_MMw50jdyze9E_cG7QunhSXb3_PQVMqD4nuXS9M64tFj5tj',
  },
  {
    id: 'cityscape',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD_9d6s-O3I9_iysqy2Q_zUEJBSN6fv01a44NEaoGqfruuH-VA4oL6kzuiZ0U-ji3kPGgSIDdPgIHsI8pF3k68BxR9Xc2izgrBTy-2VZPWlMTuRp3Tk5Z8RfPbcEeWgct8yZHM1p5tVAF32qaBjRvXcvJLSwR-LewsJrWOfKt_075phkEeTY0G2zjxdLTrHV7xG5gtecKX-k_2l83_W3Gpevrkv9AjYeIensFavl-E3ct-aRwqM3aP-BTqZxbxT7TwfSGRI9fZoBRYv',
  },
  {
    id: 'prism',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDBSDiddG34J8kzA4DFE16hAZw20icKU8Cet-reDY5tHKzQgea0lZpzZNRUPodcZji5SZOv2JLG5S_cfL-3BN2_IG4UQcZIjE0ZvLXFTJCrkyzr6q9SVz_mPGiDVJBneyLU_Tye9vv5meXWQImVP5O-YnqXetjWiVUNQXPyLBNb7IlHMIyvM8cdaQOfnCqFCoHsh9OYQRI5IUCD8kynO1GEubFqO4uQ2PSLKB9FPa43lk5AlUGUNstMuZKFKX7ldUolYmLlnCV8ZEoJ',
  },
  {
    id: 'keyboard',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA38LcLsUIg55CIK9J-vglIs_Z7TdfS2-OKC7Vuj0X1v5peWrxS9Xt3XG5oWhUDx7IT3bsQgGKkbQey5P4BUZJ_Sn6WUpt8vhXOWkjqAcMMNYk7sj2fp6B4OiG6kzAPo8Tks1CeJjMY269mlSzjXtPhEPHCyv_mGM_hBuBVz9Xrft4SsHcqPQLziN48j_a3LyDgDl_CkftEfACVDJSuhy9iNao_wB1PdT2GVI0rbN8yZXBaoibSn7dLNdwpG5NjuUIIVX0O5-QsA6WT',
  },
  {
    id: 'ferrofluid',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDh9GIjSugVNag_bjv1DuOu9ZLHMDJa4OmqLZh9OsLbt8rsgcOERI87JYnKzFlSuJKakZHelWjJ4PJXm6fznECsLnKIKoNC0tqL7a0Og6Y_S2PIwmd90PUZWEdIt2YSflu8rVP4XQ2zQU61ID44bi3-2lk3NWjeDevOo43ArmbuXi2hDLyDwxg3-1pbyXzQdlqPfpnthmMbT5CLOZuVOkwKWxCD9AAHjxGA1OZDH3ub6S0Jxjg11RTWXgbkm4haPgDxnEMPVt0QjRrB',
  },
];

export const ImageSelectionScreen: React.FC<ImageSelectionScreenProps> = ({
  onNavigateBack,
  onNavigateToCrop,
}) => {
  const { setImage } = useRenderJob();
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const requestCameraPermission = async (): Promise<boolean> => {
    if (Platform.OS !== 'android') return true;
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'Lumina Camera Permission',
          message: 'Lumina needs access to your camera to snap a photo for your e-paper tag.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn(err);
      return false;
    }
  };

  const handleLaunchCamera = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      Alert.alert('Permission Denied', 'Camera permission is required to take a photo.');
      return;
    }

    launchCamera(
      {
        mediaType: 'photo',
        includeBase64: true,
        maxWidth: 800,
        maxHeight: 800,
        quality: 0.9,
      },
      (response) => {
        if (response.didCancel) return;
        if (response.errorMessage || response.errorCode === 'camera_unavailable') {
          Alert.alert(
            'Camera Unavailable',
            'The camera is not available on this device (e.g. simulator). Would you like to use a mock photo instead?',
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Use Mock Photo',
                onPress: () => {
                  handleSelectPreset(PRESET_PHOTOS[0].id, PRESET_PHOTOS[0].url);
                },
              },
            ]
          );
          return;
        }
        const asset = response.assets?.[0];
        if (asset?.uri && asset?.base64) {
          setImage(asset.uri, asset.base64);
          onNavigateToCrop();
        }
      }
    );
  };

  const handleLaunchGallery = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        includeBase64: true,
        maxWidth: 800,
        maxHeight: 800,
        quality: 0.9,
      },
      (response) => {
        if (response.didCancel) return;
        if (response.errorMessage) {
          Alert.alert('Error', response.errorMessage);
          return;
        }
        const asset = response.assets?.[0];
        if (asset?.uri && asset?.base64) {
          setImage(asset.uri, asset.base64);
          onNavigateToCrop();
        }
      }
    );
  };

  const handleSelectPreset = async (id: string, url: string) => {
    setDownloadingId(id);
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64data = reader.result as string;
        // Strip out metadata header prefix (data:image/jpeg;base64, etc.) for imagePipeline
        const base64Clean = base64data.split(',')[1];
        setImage(url, base64Clean);
        setDownloadingId(null);
        onNavigateToCrop();
      };
      reader.readAsDataURL(blob);
    } catch (err) {
      console.error(err);
      setDownloadingId(null);
      Alert.alert('Error', 'Failed to fetch preset image. Please check your network connection.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAF6F0" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onNavigateBack} style={styles.backButton}>
          <Text style={styles.headerIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Select Image</Text>
        <View style={styles.placeholderIcon} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Quick Action Cards */}
        <View style={styles.quickGrid}>
          <TouchableOpacity style={styles.quickCard} onPress={handleLaunchCamera}>
            <View style={styles.iconCircle}>
              <Text style={styles.quickIcon}>📷</Text>
            </View>
            <Text style={styles.quickLabel}>Take a Photo</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.quickCard} onPress={handleLaunchGallery}>
            <View style={styles.iconCircle}>
              <Text style={styles.quickIcon}>🖼️</Text>
            </View>
            <Text style={styles.quickLabel}>Select from Library</Text>
          </TouchableOpacity>
        </View>

        {/* Gallery Divider */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Photos</Text>
        </View>

        {/* Recent Grid */}
        <View style={styles.recentGrid}>
          {PRESET_PHOTOS.map((preset) => (
            <TouchableOpacity
              key={preset.id}
              style={styles.recentWrapper}
              onPress={() => handleSelectPreset(preset.id, preset.url)}
              disabled={downloadingId !== null}
            >
              <Image source={{ uri: preset.url }} style={styles.recentImage} />
              {downloadingId === preset.id && (
                <View style={styles.loadingOverlay}>
                  <ActivityIndicator size="small" color="#131313" />
                </View>
              )}
            </TouchableOpacity>
          ))}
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
  },
  quickGrid: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 36,
  },
  quickCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EAE6DF',
    borderRadius: 16,
    paddingVertical: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FAF6F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  quickIcon: {
    fontSize: 24,
  },
  quickLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#131313',
    textAlign: 'center',
  },
  sectionHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#131313',
  },
  recentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  recentWrapper: {
    width: '33.33%',
    aspectRatio: 1,
    padding: 4,
  },
  recentImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
    backgroundColor: '#EAE6DF',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(250, 246, 240, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    margin: 4,
  },
});
