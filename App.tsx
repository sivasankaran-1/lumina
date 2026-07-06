import React, { useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { HomeScreen } from './src/screens/HomeScreen';
import { NFCWriteScreen } from './src/screens/NFCWriteScreen';

function App() {
  const [currentScreen, setCurrentScreen] = useState<'home' | 'write'>('home');

  return (
    <SafeAreaProvider>
      {currentScreen === 'home' ? (
        <HomeScreen onNavigateToWrite={() => setCurrentScreen('write')} />
      ) : (
        <NFCWriteScreen onNavigateBack={() => setCurrentScreen('home')} />
      )}
    </SafeAreaProvider>
  );
}

export default App;
