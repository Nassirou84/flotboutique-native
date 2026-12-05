import type { OrderReceipt } from '@/api/order/orders';
import { colors } from '@/theme/colors';
import { paymentMethodTitle } from '@/view/checkout/constants';

import { PAYMENT_STATUS_LABELS } from '../constants';
import { DetailCard, DetailRow } from './DetailCard';

export function OrderPaymentCard({ payment }: { payment: OrderReceipt['order']['payment'] }) {
  // The Paystack flow records 'success' on the payment; 'completed' is kept for older orders.
  const completed = payment.status === 'success' || payment.status === 'completed';

  return (
    <DetailCard title="Paiement">
      <DetailRow label="Mode" value={paymentMethodTitle(payment.method)} />
      <DetailRow
        label="Statut"
        value={PAYMENT_STATUS_LABELS[payment.status] ?? payment.status}
        valueStyle={{ color: completed ? colors.green : colors.orange }}
      />
      {payment.last4 ? <DetailRow label="Compte" value={payment.last4} /> : null}
      {payment.transactionId ? <DetailRow label="Transaction" value={payment.transactionId} /> : null}
    </DetailCard>
  );
}
