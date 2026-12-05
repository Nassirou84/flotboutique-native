import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/theme/colors';

import type { RequestStep } from './constants';
import { ContactStep } from './ContactStep';
import { ItemInfoStep } from './ItemInfoStep';
import { RequestFooter } from './RequestFooter';
import { RequestHeader } from './RequestHeader';
import { RequestStepper } from './RequestStepper';
import { RequestSuccess } from './RequestSuccess';
import { ReviewStep } from './ReviewStep';
import { useShoppingRequest } from './use-shopping-request';

const TITLES = { 1: 'Article', 2: 'Contact', 3: 'Confirmation' } as const;

const back = () => (router.canGoBack() ? router.back() : router.navigate('/'));

export function ShoppingRequestView() {
  const r = useShoppingRequest();
  // So a field scrolled into view above the keyboard also clears the sticky footer sitting below the scroll view.
  const [footerHeight, setFooterHeight] = useState(0);

  if (r.result) {
    return (
      <SafeAreaView style={styles.safe}>
        <RequestSuccess request={r.result} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <RequestHeader title={TITLES[r.step]} onBack={r.step === 1 ? back : () => r.setStep((r.step - 1) as RequestStep)} />
      <RequestStepper current={r.step} onStepPress={r.setStep} />

      <View style={styles.flex}>
        <KeyboardAwareScrollView
          bottomOffset={footerHeight}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {r.step === 1 ? (
            <ItemInfoStep
              images={r.images}
              onChangeImages={r.setImages}
              title={r.title}
              onChangeTitle={r.setTitle}
              description={r.description}
              onChangeDescription={r.setDescription}
              quantity={r.quantity}
              onChangeQuantity={r.setQuantity}
              errors={r.itemErrors}
            />
          ) : null}
          {r.step === 2 ? (
            <ContactStep
              fullName={r.fullName}
              onChangeFullName={r.setFullName}
              email={r.email}
              onChangeEmail={r.setEmail}
              phone={r.phone}
              onChangePhone={r.setPhone}
              preferredContact={r.preferredContact}
              onChangePreferredContact={r.setPreferredContact}
              address={r.address}
              onChangeAddress={r.setAddress}
              errors={r.contactErrors}
            />
          ) : null}
          {r.step === 3 ? (
            <ReviewStep
              images={r.images}
              title={r.title}
              description={r.description}
              quantity={r.quantity}
              fullName={r.fullName}
              email={r.email}
              phone={r.phone}
              preferredContact={r.preferredContact}
              address={r.address}
              setStep={r.setStep}
            />
          ) : null}
        </KeyboardAwareScrollView>

        <View onLayout={(e) => setFooterHeight(e.nativeEvent.layout.height)}>
          <RequestFooter step={r.step} loading={r.submitting} onPress={r.next} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { padding: 16, paddingBottom: 24 },
});
