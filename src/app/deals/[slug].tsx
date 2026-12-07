// Alias for incoming web/universal links (https://buy-from-us-self.vercel.app/deals/<slug>).
// The app's own navigation uses /offre/<slug>; this route exists only so that path still matches.
export { default } from '../offre/[slug]';
