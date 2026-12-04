import { useGetOrderSummary } from '@/api/order/orders';
import { useAuth } from '@/auth/auth-provider';

/**
 * Signed-in customer's store credit and how much of `amountDue` it covers. The API applies it automatically
 * when the order is created, so this only shows what will happen. Amounts are in the base currency.
 */
export function useStoreCredit(amountDue: number) {
  const { user } = useAuth();
  // Fresh balance from the orders summary, else the one sent at login.
  const { data: summary } = useGetOrderSummary(user?.id ?? 0);

  const balance = user ? Math.max(0, summary?.creditBalance ?? user.creditBalance ?? 0) : 0;
  const applied = Math.min(balance, Math.max(0, amountDue));

  return { balance, applied, toPay: Math.max(0, amountDue - applied), remaining: balance - applied };
}
