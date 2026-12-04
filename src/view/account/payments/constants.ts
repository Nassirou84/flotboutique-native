export const BRAND_LABELS: Record<string, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  amex: 'American Express',
  verve: 'Verve',
  discover: 'Discover',
  diners: 'Diners Club',
  jcb: 'JCB',
};

export const brandLabel = (brand?: string | null) => (brand && BRAND_LABELS[brand.toLowerCase()]) || 'Carte bancaire';
