import { GoogleSignin, isSuccessResponse } from '@react-native-google-signin/google-signin';

// The iOS OAuth client (Google Cloud Console, bundle id com.reitos.flot-boutique). Its reversed form is
// also set as the "iosUrlScheme" config plugin option in app.json; keep both in sync if it ever changes.
const IOS_CLIENT_ID = '376640118522-p2pc38d16ef8s09egan5j4g7c4und7b0.apps.googleusercontent.com';

// webClientId is the same Google OAuth web client as the storefront and the API (both read GOOGLE_CLIENT_ID):
// the backend verifies the ID token's audience against that one client, whichever app obtained it.
GoogleSignin.configure({
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
  iosClientId: IOS_CLIENT_ID,
});

/** Opens the native Google account picker. The ID token to send to the backend, or null if the user cancelled. */
export const signInWithGoogle = async (): Promise<string | null> => {
  await GoogleSignin.hasPlayServices();
  const response = await GoogleSignin.signIn();
  if (!isSuccessResponse(response)) return null;
  return response.data.idToken;
};
