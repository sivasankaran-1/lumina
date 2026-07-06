/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

// Mock native modules for Jest environment
jest.mock('react-native-nfc-manager', () => ({
  default: {
    start: jest.fn(),
    isSupported: jest.fn().mockResolvedValue(true),
    requestTechnology: jest.fn(),
    cancelTechnologyRequest: jest.fn(),
    getTag: jest.fn(),
  },
  NfcTech: {
    Ndef: 'Ndef',
    NfcA: 'NfcA',
  },
}));

jest.mock('react-native-image-picker', () => ({
  launchImageLibrary: jest.fn(),
  launchCamera: jest.fn(),
}));


test('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});
