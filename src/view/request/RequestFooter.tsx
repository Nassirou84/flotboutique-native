import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/theme/colors';
import { AuthButton } from '@/view/auth';

import type { RequestStep } from './constants';

const CTA: Record<RequestStep, { label: string; icon: 'arrow-forward' | 'checkmark-circle-outline' }> = {
  1: { label: 'Continuer', icon: 'arrow-forward' },
  2: { label: 'Vérifier ma demande', icon: 'arrow-forward' },
  3: { label: 'Soumettre la requête', icon: 'checkmark-circle-outline' },
};

type Props = { step: RequestStep; loading: boolean; onPress: () => void };

/** Sticky bar with the button that moves to the next step (or submits the request). */
export function RequestFooter({ step, loading, onPress }: Props) {
  const { bottom } = useSafeAreaInsets();
  const { label, icon } = CTA[step];

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(bottom, 12) }]}>
      <AuthButton label={label} icon={icon} iconRight loading={loading} onPress={onPress} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    marginTop: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
