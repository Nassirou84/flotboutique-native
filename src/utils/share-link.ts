// Must match the host configured for universal/app links in app.json (ios.associatedDomains, android.intentFilters).
const PRODUCT_WEB_HOST = 'buy-from-us-self.vercel.app';

/** The public web URL for a product, used when sharing. Opens the app directly on a device that has it installed. */
export function productShareUrl(slug: string) {
  return `https://${PRODUCT_WEB_HOST}/products/${slug}`;
}
