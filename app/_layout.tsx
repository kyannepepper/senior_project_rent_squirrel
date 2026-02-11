// app/_layout.tsx
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '../context/AuthContext';


export default function RootLayout() {

  return (
    <AuthProvider>
      
      <StatusBar style="light" />

      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#f1f2f4' },
        }}
      />
    </AuthProvider>
  );
}
