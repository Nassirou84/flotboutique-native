// Alias for incoming web/universal links (https://buy-from-us-self.vercel.app/collections/<id>).
// The app's own navigation uses /collection/<id>; this route exists only so that path still matches.
export { default } from '../collection/[id]';
