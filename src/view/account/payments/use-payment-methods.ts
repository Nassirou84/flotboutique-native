import { useQueryClient } from '@tanstack/react-query';
import { Alert } from 'react-native';

import {
  deletePaymentMethod,
  paymentMethodsQueryKey,
  setDefaultPaymentMethod,
  useGetPaymentMethods,
} from '@/api/payment-method/payment-methods';
import { useAuth } from '@/auth/auth-provider';
import type { PaymentMethod } from '@/types/payment-method';
import { getErrorMessage } from '@/utils/errors';
import { notifyError, notifySuccess } from '@/utils/notify';

import { brandLabel } from './constants';

/** Cards saved by Paystack for the signed-in user: set the default or remove one. */
export function usePaymentMethods() {
  const { user, loading } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.id ?? 0;
  const query = useGetPaymentMethods(userId);

  const run = async (action: () => Promise<void>, success: string, failure: string) => {
    try {
      await action();
      await queryClient.invalidateQueries({ queryKey: paymentMethodsQueryKey(userId) });
      notifySuccess(success);
    } catch (error) {
      notifyError(getErrorMessage(error, failure));
    }
  };

  return {
    user,
    loading,
    methods: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
    setDefault: (id: string) =>
      run(() => setDefaultPaymentMethod(id), 'Carte par défaut mise à jour', 'Erreur lors de la modification de la carte par défaut'),
    remove: (method: PaymentMethod) =>
      Alert.alert(
        'Supprimer la carte',
        method.lastFourDigits
          ? `Supprimer la carte se terminant par ${method.lastFourDigits} ? Vous pourrez l'ajouter à nouveau lors de votre prochain paiement.`
          : `Supprimer cette carte ${brandLabel(method.cardBrand)} enregistrée ? Vous pourrez l'ajouter à nouveau lors de votre prochain paiement.`,
        [
          { text: 'Annuler', style: 'cancel' },
          {
            text: 'Supprimer',
            style: 'destructive',
            onPress: () => {
              run(() => deletePaymentMethod(method.id), 'Carte supprimée', 'Erreur lors de la suppression de la carte');
            },
          },
        ],
      ),
  };
}
