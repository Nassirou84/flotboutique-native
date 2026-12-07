import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';

const BIOMETRIC_ENABLED_KEY = 'flot.biometric_enabled';
const BIOMETRIC_EMAIL_KEY = 'flot.biometric_email';
const BIOMETRIC_PASSWORD_KEY = 'flot.biometric_password';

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

/** The email and password behind biometric login, encrypted at rest by SecureStore (Keychain / Keystore). */
export async function saveBiometricCredentials(email: string, password: string): Promise<void> {
  await SecureStore.setItemAsync(BIOMETRIC_EMAIL_KEY, email);
  await SecureStore.setItemAsync(BIOMETRIC_PASSWORD_KEY, password);
}

export async function getBiometricCredentials(): Promise<{ email: string; password: string } | null> {
  try {
    const [email, password] = await Promise.all([
      SecureStore.getItemAsync(BIOMETRIC_EMAIL_KEY),
      SecureStore.getItemAsync(BIOMETRIC_PASSWORD_KEY),
    ]);
    return email && password ? { email, password } : null;
  } catch {
    return null;
  }
}

export async function clearBiometricCredentials(): Promise<void> {
  await SecureStore.deleteItemAsync(BIOMETRIC_EMAIL_KEY);
  await SecureStore.deleteItemAsync(BIOMETRIC_PASSWORD_KEY);
}

/** Prompts the system Face ID / fingerprint sheet. Resolves to whether it succeeded. */
export async function promptBiometricUnlock(): Promise<boolean> {
  try {
    const { success } = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Connexion à Flot Boutique',
      cancelLabel: 'Annuler',
      disableDeviceFallback: false,
    });
    return success;
  } catch {
    return false;
  }
}
