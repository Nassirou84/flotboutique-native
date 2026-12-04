import { Ionicons } from '@expo/vector-icons';
import { useRef } from 'react';
import { ActivityIndicator, Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView, type WebViewNavigation } from 'react-native-webview';

import { colors } from '@/theme/colors';

const CANCEL_URL = 'standard.paystack.co/close';
const PAYSTACK_CHECKOUT_HOST = /^https:\/\/checkout\.paystack\.com\//;

/** The `reference` / `trxref` query value of the callback URL Paystack redirects to after a payment. */
function referenceFromCallback(url: string): string | null {
  if (PAYSTACK_CHECKOUT_HOST.test(url)) return null;
  const match = /[?&](?:reference|trxref)=([^&#]+)/.exec(url);
  return match ? decodeURIComponent(match[1]) : null;
}

type Props = {
  /** Paystack's hosted checkout (`authorization_url`); the modal is shown while it is set. */
  url: string | null;
  /** Paystack redirected to the callback: the payment went through on its side (the API still verifies it). */
  onCompleted: (reference: string | null) => void;
  /** Cancelled on Paystack's page or closed by the customer. */
  onClosed: () => void;
};

/**
 * Paystack's hosted checkout in a web view: it collects the card (3-D Secure included) or the mobile money
 * wallet and number. It finishes by redirecting to the callback URL, or to its close URL when cancelled.
 */
export function PaystackCheckoutModal({ url, onCompleted, onClosed }: Props) {
  // Paystack may redirect more than once (callback, then the storefront page): report the outcome once.
  const done = useRef(false);

  const finish = (reference: string | null, cancelled: boolean) => {
    if (done.current) return;
    done.current = true;
    if (cancelled) onClosed();
    else onCompleted(reference);
  };

  const onRequest = (request: WebViewNavigation) => {
    const target = request.url;
    if (target.includes(CANCEL_URL)) {
      finish(null, true);
      return false;
    }
    const reference = referenceFromCallback(target);
    if (reference) {
      finish(reference, false);
      return false;
    }
    // Mobile money wallets may hand over to their app (wave://, intent://...).
    if (!/^https?:/i.test(target) && !/^about:/i.test(target)) {
      Linking.openURL(target).catch(() => {});
      return false;
    }
    return true;
  };

  return (
    <Modal
      visible={!!url}
      animationType="slide"
      presentationStyle="pageSheet"
      onShow={() => {
        done.current = false;
      }}
      onRequestClose={() => finish(null, true)}>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <Ionicons name="lock-closed" size={16} color={colors.green} />
          <Text style={styles.title}>Paiement sécurisé</Text>
          <Pressable
            onPress={() => finish(null, true)}
            hitSlop={8}
            style={styles.close}
            accessibilityRole="button"
            accessibilityLabel="Fermer le paiement">
            <Ionicons name="close" size={24} color={colors.text} />
          </Pressable>
        </View>
        {url ? (
          <WebView
            source={{ uri: url }}
            originWhitelist={['*']}
            onShouldStartLoadWithRequest={onRequest}
            // Android does not call onShouldStartLoadWithRequest for every redirect: check navigations too.
            onNavigationStateChange={(state) => {
              if (state.url.includes(CANCEL_URL)) finish(null, true);
              else {
                const reference = referenceFromCallback(state.url);
                if (reference) finish(reference, false);
              }
            }}
            startInLoadingState
            renderLoading={() => (
              <View style={styles.loading}>
                <ActivityIndicator color={colors.primary} size="large" />
              </View>
            )}
            javaScriptEnabled
            domStorageEnabled
            setSupportMultipleWindows={false}
          />
        ) : null}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 52,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  title: { flex: 1, fontSize: 16, fontWeight: '700', color: colors.text },
  close: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  loading: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
});
