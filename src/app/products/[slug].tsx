// Alias for incoming web/universal links (https://buy-from-us-self.vercel.app/products/<slug>).
// The app's own navigation uses /product/<slug>; this route exists only so that path still matches.
export { default } from '../product/[slug]';
