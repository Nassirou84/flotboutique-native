import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { KeyboardProvider } from 'react-native-keyboard-controller';

import { AuthProvider } from '@/auth/auth-provider';
import { BasketProvider } from '@/providers/basket-provider';
import { CurrencyProvider } from '@/providers/currency-provider';
import { QueryProvider } from '@/providers/query-provider';
import { WishlistProvider } from '@/providers/wishlist-provider';
import { DeviceApprovalWatcher } from '@/view/device-approval';
import { BiometricEnrollPrompt } from '@/view/security/BiometricEnrollPrompt';

// A deep link (universal link) opens straight to the matched screen; without an anchor there's nothing
// underneath it, so the back button would exit the app instead of returning to Home.
export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  return (
    <KeyboardProvider>
      <QueryProvider>
        <CurrencyProvider>
          <AuthProvider>
            <BasketProvider>
              <WishlistProvider>
                <StatusBar style="dark" />
                <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
                  <Stack.Screen name="recherche" options={{ animation: 'fade' }} />
                  <Stack.Screen name="product/[slug]" options={{ animation: 'simple_push', animationDuration: 200 }} />
                </Stack>
                <DeviceApprovalWatcher />
                <BiometricEnrollPrompt />
              </WishlistProvider>
            </BasketProvider>
          </AuthProvider>
        </CurrencyProvider>
      </QueryProvider>
    </KeyboardProvider>
  );
}
