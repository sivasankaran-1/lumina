import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useRenderJob } from './src/store/useRenderJob';
import { HomeScreen } from './src/screens/HomeScreen';
import { ImageSelectionScreen } from './src/screens/ImageSelectionScreen';
import { CropScreen } from './src/screens/CropScreen';
import { RenderSettingsScreen } from './src/screens/RenderSettingsScreen';
import { NFCWriteScreen } from './src/screens/NFCWriteScreen';
import { UnsupportedTagScreen } from './src/screens/UnsupportedTagScreen';
import { ConnectionLostScreen } from './src/screens/ConnectionLostScreen';

function App() {
  const { currentScreen, setScreen } = useRenderJob();

  const renderScreen = () => {
    switch (currentScreen) {
      case 'home':
        return (
          <HomeScreen
            onNavigateToSelectImage={() => setScreen('select_image')}
            onNavigateToWrite={() => setScreen('write')}
          />
        );
      case 'select_image':
        return (
          <ImageSelectionScreen
            onNavigateBack={() => setScreen('home')}
            onNavigateToCrop={() => setScreen('crop')}
          />
        );
      case 'crop':
        return (
          <CropScreen
            onNavigateBack={() => setScreen('select_image')}
            onNavigateToSettings={() => setScreen('settings')}
          />
        );
      case 'settings':
        return (
          <RenderSettingsScreen
            onNavigateBack={() => setScreen('crop')}
            onNavigateToWrite={() => setScreen('write')}
          />
        );
      case 'write':
        return (
          <NFCWriteScreen
            onNavigateBack={() => setScreen('settings')}
          />
        );
      case 'unsupported_tag':
        return (
          <UnsupportedTagScreen
            onNavigateBack={() => setScreen('settings')}
            onNavigateToSelectImage={() => setScreen('select_image')}
          />
        );
      case 'connection_lost':
        return (
          <ConnectionLostScreen
            onNavigateBack={() => setScreen('settings')}
            onNavigateToWrite={() => setScreen('write')}
          />
        );
      default:
        return (
          <HomeScreen
            onNavigateToSelectImage={() => setScreen('select_image')}
            onNavigateToWrite={() => setScreen('write')}
          />
        );
    }
  };

  return (
    <SafeAreaProvider>
      {renderScreen()}
    </SafeAreaProvider>
  );
}

export default App;
