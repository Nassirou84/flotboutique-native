import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useGetOrder } from '@/api/order/orders';
import { initiateReturn, RETURN_ERRORS, RETURN_REASONS, useGetReturnableItems, type InitiateReturnResponse, type ReturnResolution } from '@/api/returns/returns';
import { useAuth } from '@/auth/auth-provider';
import { colors } from '@/theme/colors';
import { notifyError } from '@/utils/notify';

type Line = { quantity: number; reason: string };

const errorCode = (error: unknown) => (error && typeof error === 'object' ? (error as { error?: string }).error : typeof error === 'string' ? error : undefined);

/** Return request for a delivered order: items with a quantity and a reason each, and store credit or refund. */
export function ReturnRequestView() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { data: order } = useGetOrder(id);
  const { data, isLoading, isError } = useGetReturnableItems(order?.uid);
  const [lines, setLines] = useState<Record<number, Line>>({});
  const [resolution, setResolution] = useState<ReturnResolution>('credit');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<InitiateReturnResponse | null>(null);

  const items = data?.items ?? [];
  const creditAllowed = data?.acceptStoreCredit !== false;
  const effectiveResolution: ReturnResolution = creditAllowed ? resolution : 'refund';

  const toggle = (itemId: number) =>
    setLines((prev) => {
      const next = { ...prev };
      if (next[itemId]) delete next[itemId];
      else next[itemId] = { quantity: 1, reason: '' };
      return next;
    });

  const update = (itemId: number, patch: Partial<Line>) => setLines((prev) => ({ ...prev, [itemId]: { ...prev[itemId], ...patch } }));

  const submit = async () => {
    const selected = Object.entries(lines);
    if (selected.length === 0) return notifyError('Veuillez sélectionner au moins un article à retourner.');
    if (selected.some(([, l]) => !l.reason)) return notifyError('Veuillez sélectionner un motif pour chaque article sélectionné.');
    if (!order || !user?.email) return;
    setSending(true);
    try {
      setDone(
        await initiateReturn({
          orderNumber: order.uid,
          email: user.email,
          resolution: effectiveResolution,
          items: selected.map(([itemId, l]) => ({ itemId: Number(itemId), quantity: l.quantity, reason: l.reason })),
          message: message.trim() || undefined,
        }),
      );
    } catch (error) {
      const code = errorCode(error);
      notifyError((code && RETURN_ERRORS[code]) || "Nous n'avons pas pu envoyer votre demande de retour. Veuillez réessayer.", 'Retour impossible');
    } finally {
      setSending(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8} style={styles.back} accessibilityRole="button" accessibilityLabel="Retour">
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>Retourner un article</Text>
      </View>

      {done ? (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.success}>
            <Ionicons name="checkmark-circle" size={48} color={colors.green} />
            <Text style={styles.successTitle}>Demande de retour envoyée</Text>
            <Text style={styles.muted}>Vous recevrez les instructions de retour par e-mail très vite.</Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.label}>Référence</Text>
            <Text style={styles.value}>{done.returnUid}</Text>
            <Text style={styles.label}>Mode de remboursement</Text>
            <Text style={styles.value}>{done.refundType === 'credit' ? 'Avoir en boutique' : "Remboursement sur le paiement d'origine"}</Text>
            <Text style={styles.label}>Articles</Text>
            {done.items.map((item, index) => (
              <Text key={index} style={styles.value}>
                {item.quantity} × {item.title} — {item.reason}
              </Text>
            ))}
          </View>
          <Pressable onPress={() => router.back()} style={styles.primary} accessibilityRole="button">
            <Text style={styles.primaryText}>Retour à la commande</Text>
          </Pressable>
        </ScrollView>
      ) : (
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <Text style={styles.muted}>
              Vous disposez de 10 jours après la livraison. Les articles doivent être retournés dans leur emballage d’origine.
            </Text>

            <Text style={styles.section}>Articles à retourner</Text>
            {isLoading || !order ? (
              <ActivityIndicator color={colors.primary} />
            ) : isError ? (
              <Text style={styles.muted}>Nous n’avons pas pu charger cette commande. Réessayez plus tard.</Text>
            ) : items.length === 0 ? (
              <Text style={styles.muted}>Cette commande ne contient aucun article pouvant être retourné.</Text>
            ) : (
              items.map((item) => {
                const line = lines[item.id];
                return (
                  <View key={item.id} style={[styles.card, line && styles.cardActive]}>
                    <Pressable onPress={() => toggle(item.id)} style={styles.itemRow} accessibilityRole="checkbox" accessibilityState={{ checked: !!line }}>
                      <Ionicons name={line ? 'checkbox' : 'square-outline'} size={22} color={line ? colors.primary : colors.textMuted} />
                      <Text style={styles.itemTitle} numberOfLines={2}>
                        {item.title ?? 'Article'}
                      </Text>
                    </Pressable>
                    {line ? (
                      <>
                        {item.quantity > 1 ? (
                          <View style={styles.qtyRow}>
                            <Text style={styles.label}>Quantité</Text>
                            <Pressable onPress={() => update(item.id, { quantity: Math.max(1, line.quantity - 1) })} style={styles.qtyButton} accessibilityLabel="Moins">
                              <Ionicons name="remove" size={16} color={colors.text} />
                            </Pressable>
                            <Text style={styles.value}>
                              {line.quantity} sur {item.quantity}
                            </Text>
                            <Pressable onPress={() => update(item.id, { quantity: Math.min(item.quantity, line.quantity + 1) })} style={styles.qtyButton} accessibilityLabel="Plus">
                              <Ionicons name="add" size={16} color={colors.text} />
                            </Pressable>
                          </View>
                        ) : null}
                        <Text style={styles.label}>Motif du retour</Text>
                        <View style={styles.chips}>
                          {RETURN_REASONS.map((reason) => (
                            <Pressable
                              key={reason}
                              onPress={() => update(item.id, { reason })}
                              style={[styles.chip, line.reason === reason && styles.chipActive]}
                              accessibilityRole="radio"
                              accessibilityState={{ selected: line.reason === reason }}>
                              <Text style={[styles.chipText, line.reason === reason && styles.chipTextActive]}>{reason}</Text>
                            </Pressable>
                          ))}
                        </View>
                      </>
                    ) : null}
                  </View>
                );
              })
            )}

            <Text style={styles.section}>Remboursement souhaité</Text>
            {(
              [
                { value: 'credit', title: 'Avoir en boutique (le plus rapide)', desc: creditAllowed ? 'Immédiat après validation' : 'Non disponible pour cette commande' },
                { value: 'refund', title: "Remboursement sur le paiement d'origine", desc: 'Sous 10 jours ouvrés après validation' },
              ] as const
            ).map((option) => {
              const disabled = option.value === 'credit' && !creditAllowed;
              const selected = effectiveResolution === option.value;
              return (
                <Pressable
                  key={option.value}
                  onPress={() => setResolution(option.value)}
                  disabled={disabled}
                  style={[styles.card, styles.option, selected && styles.cardActive, disabled && styles.disabled]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected, disabled }}>
                  <Ionicons name={selected ? 'radio-button-on' : 'radio-button-off'} size={20} color={selected ? colors.primary : colors.textMuted} />
                  <View style={styles.flex}>
                    <Text style={styles.itemTitle}>{option.title}</Text>
                    <Text style={styles.muted}>{option.desc}</Text>
                  </View>
                </Pressable>
              );
            })}

            <Text style={styles.section}>Détails supplémentaires (facultatif)</Text>
            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder="Tout ce que nous devrions savoir…"
              placeholderTextColor={colors.strike}
              multiline
              style={styles.textarea}
            />

            <Pressable onPress={submit} disabled={sending || items.length === 0} style={[styles.primary, (sending || items.length === 0) && styles.disabled]} accessibilityRole="button">
              {sending ? <ActivityIndicator color={colors.surface} /> : <Text style={styles.primaryText}>Envoyer la demande de retour</Text>}
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, height: 56 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: 20, fontWeight: '700', color: colors.text },
  content: { gap: 12, padding: 16, paddingBottom: 40 },
  section: { marginTop: 8, fontSize: 15, fontWeight: '700', color: colors.text },
  muted: { fontSize: 13, lineHeight: 19, color: colors.textMuted },
  card: { gap: 8, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  cardActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  itemTitle: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.text },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  qtyButton: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  label: { fontSize: 12, fontWeight: '600', color: colors.textMuted },
  value: { fontSize: 14, fontWeight: '600', color: colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  chipActive: { borderColor: colors.primary, backgroundColor: colors.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: colors.text },
  chipTextActive: { color: colors.surface },
  textarea: { minHeight: 90, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, textAlignVertical: 'top', color: colors.text },
  primary: { height: 50, marginTop: 8, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  primaryText: { fontSize: 15, fontWeight: '700', color: colors.surface },
  disabled: { opacity: 0.5 },
  success: { alignItems: 'center', gap: 8, padding: 16 },
  successTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
});
