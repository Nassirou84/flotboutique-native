import { useEffect, useState, type ReactNode } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors } from '@/theme/colors';

type Props = {
  visible: boolean;
  /** Backdrop tap and Android back button (unless `onRequestClose` says otherwise). */
  onClose: () => void;
  /** Android back button, when it should do something else than `onClose` (e.g. nothing while busy). */
  onRequestClose?: () => void;
  /** Whether a tap on the dimmed backdrop closes the sheet. */
  dismissOnBackdrop?: boolean;
  /** Lifts the sheet above the keyboard (for sheets with inputs). */
  keyboardAvoiding?: boolean;
  /** Layout of the sheet itself (gap, max height...). */
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

const DURATION = 240;

/**
 * A sheet that slides up from the bottom while the dimmed backdrop fades in on its own. (The modal's built-in
 * "slide" would carry the backdrop up with the sheet.) Keeps showing its last content while it slides out.
 */
export function BottomSheet({
  visible,
  onClose,
  onRequestClose,
  dismissOnBackdrop = true,
  keyboardAvoiding = false,
  style,
  children,
}: Props) {
  // `mounted` outlives `visible` so the closing animation can play.
  const [mounted, setMounted] = useState(visible);
  const [progress] = useState(() => new Animated.Value(0)); // 0 closed, 1 open
  const [height, setHeight] = useState(360);
  const [lastChildren, setLastChildren] = useState(children);

  // Adjusting state while rendering (not in an effect): mount as soon as it is asked to show, remember the content.
  if (visible && !mounted) setMounted(true);
  if (visible && children !== lastChildren) setLastChildren(children);

  useEffect(() => {
    Animated.timing(progress, {
      toValue: visible ? 1 : 0,
      duration: DURATION,
      easing: visible ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished && !visible) setMounted(false);
    });
  }, [visible, progress]);

  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={onRequestClose ?? onClose} statusBarTranslucent>
      <KeyboardAvoidingView
        enabled={keyboardAvoiding}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.root}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, { opacity: progress }]}>
          {dismissOnBackdrop ? (
            <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityRole="button" accessibilityLabel="Fermer" />
          ) : null}
        </Animated.View>
        <Animated.View
          onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
          style={[
            styles.sheet,
            style,
            { transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [height, 0] }) }] },
          ]}>
          {visible ? children : lastChildren}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** The small grip bar some sheets show at their top. */
export const SheetHandle = () => <View style={styles.handle} />;

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { backgroundColor: 'rgba(15, 23, 42, 0.4)' },
  sheet: {
    padding: 20,
    paddingBottom: 36,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    backgroundColor: colors.surface,
  },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border },
});
