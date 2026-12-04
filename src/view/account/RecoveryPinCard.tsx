import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { removeRecoveryPin, setRecoveryPin } from '@/api/devices/devices';
import { colors } from '@/theme/colors';
import { getErrorMessage } from '@/utils/errors';
import { notifyError, notifySuccess } from '@/utils/notify';

const digitsOnly = (value: string) => value.replace(/\D/g, '').slice(0, 6);

type Props = { isSet: boolean; onChanged: () => void };

/**
 * Account recovery PIN: support asks for it if the customer loses every trusted device. It protects the
 * account even if their email or phone is taken over. Set or removed from a trusted device only.
 */
export function RecoveryPinCard({ isSet, onChanged }: Props) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);

  const remove = () =>
    Alert.alert('Supprimer le code de récupération', 'Vous ne pourrez plus le donner au support pour récupérer votre compte.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          setBusy(true);
          try {
            await removeRecoveryPin();
            notifySuccess('Code de récupération supprimé.');
            onChanged();
          } catch (error) {
            notifyError(getErrorMessage(error, 'Une erreur inattendue est survenue.'));
          } finally {
            setBusy(false);
          }
        },
      },
    ]);

  return (
    <View style={styles.card}>
      <View style={styles.titleRow}>
        <Ionicons name="key-outline" size={20} color={colors.primary} />
        <Text style={styles.title}>Code de récupération</Text>
        {isSet ? (
          <View style={styles.active}>
            <Ionicons name="shield-checkmark" size={12} color={colors.green} />
            <Text style={styles.activeText}>Actif</Text>
          </View>
        ) : null}
      </View>
      <Text style={styles.description}>
        Un code à 6 chiffres que notre support vous demandera si vous perdez un jour tous vos appareils de confiance. Il
        protège votre compte même si votre e-mail ou votre numéro est piraté.
      </Text>

      {!isSet ? (
        <View style={styles.suggestion}>
          <Text style={styles.suggestionText}>
            Vous n’avez pas encore de code de récupération. Créez-en un maintenant pour pouvoir récupérer votre compte si
            vous perdez vos appareils.
          </Text>
        </View>
      ) : null}

      <View style={styles.actions}>
        <Pressable
          onPress={() => setEditing(true)}
          disabled={busy}
          style={[styles.button, isSet ? styles.buttonOutline : styles.buttonPrimary, busy && styles.disabled]}
          accessibilityRole="button">
          <Text style={[styles.buttonText, isSet ? { color: colors.primary } : { color: colors.surface }]}>
            {isSet ? 'Changer le code' : 'Créer un code de récupération'}
          </Text>
        </Pressable>
        {isSet ? (
          <Pressable onPress={remove} disabled={busy} style={[styles.button, busy && styles.disabled]} accessibilityRole="button">
            <Text style={[styles.buttonText, { color: colors.danger }]}>Supprimer</Text>
          </Pressable>
        ) : null}
      </View>

      <RecoveryPinModal visible={editing} isSet={isSet} onClose={() => setEditing(false)} onSaved={onChanged} />
    </View>
  );
}

type ModalProps = { visible: boolean; isSet: boolean; onClose: () => void; onSaved: () => void };

function RecoveryPinModal({ visible, isSet, onClose, onSaved }: ModalProps) {
  const [pin, setPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const close = () => {
    setPin('');
    setConfirm('');
    setShow(false);
    setError(undefined);
    onClose();
  };

  const save = async () => {
    if (!/^\d{6}$/.test(pin)) return setError('Le code doit comporter exactement 6 chiffres.');
    if (pin !== confirm) return setError('Les deux codes ne correspondent pas.');
    setBusy(true);
    try {
      await setRecoveryPin(pin);
      notifySuccess('Code de récupération enregistré', "Ne le communiquez qu'à notre support lorsque vous nous appelez.", 3500);
      onSaved();
      close();
    } catch (e) {
      setError(getErrorMessage(e, 'Une erreur inattendue est survenue.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.sheetTitle}>{isSet ? 'Changer le code' : 'Créer un code de récupération'}</Text>
          <Text style={styles.description}>
            Choisissez un code à 6 chiffres facile à retenir. Notre support vous le demandera si vous perdez un jour tous vos
            appareils de confiance.
          </Text>

          {[
            { label: 'Nouveau code', value: pin, onChange: (v: string) => setPin(digitsOnly(v)) },
            {
              label: 'Confirmer le code',
              value: confirm,
              onChange: (v: string) => {
                const value = digitsOnly(v);
                setConfirm(value);
                setError(value.length === 6 && value !== pin ? 'Les deux codes ne correspondent pas.' : undefined);
              },
            },
          ].map((field) => (
            <View key={field.label} style={styles.field}>
              <Text style={styles.label}>{field.label}</Text>
              <TextInput
                value={field.value}
                onChangeText={field.onChange}
                placeholder="6 chiffres"
                placeholderTextColor={colors.strike}
                keyboardType="number-pad"
                secureTextEntry={!show}
                maxLength={6}
                style={styles.input}
              />
            </View>
          ))}

          <Pressable onPress={() => setShow(!show)} style={styles.showRow} accessibilityRole="button">
            <Ionicons name={show ? 'eye-off-outline' : 'eye-outline'} size={18} color={colors.textMuted} />
            <Text style={styles.showText}>{show ? 'Masquer le code' : 'Afficher le code'}</Text>
          </Pressable>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Pressable
            onPress={save}
            disabled={busy || pin.length !== 6 || confirm.length !== 6}
            style={[styles.button, styles.buttonPrimary, styles.fullWidth, (busy || pin.length !== 6 || confirm.length !== 6) && styles.disabled]}
            accessibilityRole="button">
            {busy ? <ActivityIndicator color={colors.surface} /> : <Text style={[styles.buttonText, { color: colors.surface }]}>Enregistrer le code</Text>}
          </Pressable>
          <Pressable onPress={close} style={[styles.button, styles.fullWidth]} accessibilityRole="button">
            <Text style={[styles.buttonText, { color: colors.textMuted }]}>Annuler</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 10,
    padding: 14,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontSize: 16, fontWeight: '700', color: colors.text },
  active: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: colors.greenSoft },
  activeText: { fontSize: 11, fontWeight: '700', color: colors.green },
  description: { fontSize: 13, lineHeight: 19, color: colors.textMuted },
  suggestion: { padding: 10, borderRadius: 10, backgroundColor: colors.orangeSoft },
  suggestionText: { fontSize: 13, lineHeight: 18, color: colors.orange },
  actions: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  button: { minHeight: 44, paddingHorizontal: 16, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  buttonPrimary: { backgroundColor: colors.primary },
  buttonOutline: { borderWidth: 1, borderColor: colors.primary },
  buttonText: { fontSize: 14, fontWeight: '700' },
  disabled: { opacity: 0.5 },
  fullWidth: { alignSelf: 'stretch' },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15, 23, 42, 0.4)' },
  sheet: { gap: 12, padding: 20, paddingBottom: 36, borderTopLeftRadius: 20, borderTopRightRadius: 20, backgroundColor: colors.surface },
  sheetTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  field: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600', color: colors.text },
  input: {
    height: 48,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: 18,
    letterSpacing: 4,
    color: colors.text,
    backgroundColor: colors.background,
  },
  showRow: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' },
  showText: { fontSize: 13, color: colors.textMuted },
  error: { fontSize: 13, color: colors.danger },
});
