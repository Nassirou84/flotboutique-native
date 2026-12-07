import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';

const BIOMETRIC_ENABLED_KEY = 'flot.biometric_enabled';

/** Whether the device has biometric hardware set up (fingerprint, Face ID…) at all; just a capability check. */
export async function isBiometricAvailable(): Promise<boolean> {
  try {
    return (await LocalAuthentication.hasHardwareAsync()) && (await LocalAuthentication.isEnrolledAsync());
  } catch {
    return false;
  }
}

export async function getBiometricEnabled(): Promise<boolean> {
  try {
    return (await SecureStore.getItemAsync(BIOMETRIC_ENABLED_KEY)) === 'true';
  } catch {
    return false;
  }
}

export async function setBiometricEnabled(enabled: boolean): Promise<void> {
  await SecureStore.setItemAsync(BIOMETRIC_ENABLED_KEY, enabled ? 'true' : 'false');
}

/** Prompts the system Face ID / fingerprint sheet. Resolves to whether it succeeded. */
export async function promptBiometricUnlock(): Promise<boolean> {
  try {
    const { success } = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Déverrouillez Flot Boutique',
      cancelLabel: 'Annuler',
      disableDeviceFallback: false,
    });
    return success;
  } catch {
    return false;
  }
}
