import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { AuthContext, useAuthState } from './src/hooks/useAuth';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  const authState = useAuthState();

  return (
    <AuthContext.Provider value={authState}>
      <StatusBar style="light" />
      <AppNavigator />
    </AuthContext.Provider>
  );
}
