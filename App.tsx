// ─────────────────────────────────────────────────
//  Knight Runner — Root App Component
// ─────────────────────────────────────────────────
import 'react-native-gesture-handler'; // MUST be first import
import React from 'react';
import { AppNavigator } from './src/AppNavigator';

export default function App() {
  return <AppNavigator />;
}
