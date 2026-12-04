import { router } from 'expo-router';
import { AccessibilityInfo, Alert, Platform, ToastAndroid } from 'react-native';

export const notifyError = (message: string, title = 'Erreur') => Alert.alert(title, message);

/** Tells a guest the action needs an account, and offers to go to the sign-in page. */
export const notifySignIn = (message: string, title = 'Connexion requise') =>
  Alert.alert(title, message, [
    { text: 'Annuler', style: 'cancel' },
    { text: 'Se connecter', onPress: () => router.navigate('/connexion') },
  ]);

const joined = (title: string, message?: string) => (message ? `${title}\n${message}` : title);

/**
 * Confirms that something worked. Android shows its system toast; iOS has none, so it shows an alert (like errors).
 * `duration` over 2.5 s uses Android's long toast.
 */
export const notifySuccess = (title: string, message?: string, duration = 2000) => {
  if (Platform.OS === 'android') {
    ToastAndroid.show(joined(title, message), duration > 2500 ? ToastAndroid.LONG : ToastAndroid.SHORT);
    return;
  }
  Alert.alert(title, message);
};

/**
 * A light confirmation for frequent actions (adding to the basket) whose result is already visible on screen:
 * Android's toast, and on iOS only a screen-reader announcement, so no alert interrupts the shopping.
 */
export const notifyBrief = (title: string, message?: string) => {
  if (Platform.OS === 'android') ToastAndroid.show(joined(title, message), ToastAndroid.SHORT);
  else AccessibilityInfo.announceForAccessibility(joined(title, message));
};
