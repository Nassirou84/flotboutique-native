/**
 * Whether it's worth showing the "enable biometric login?" prompt right after this sign-in: only once per
 * interactive sign-in, only when the device actually supports it, and only when it isn't already on.
 */
export function shouldOfferBiometricLogin(opts: {
  justAuthenticated: boolean;
  biometricAvailable: boolean;
  biometricEnabled: boolean;
}): boolean {
  return opts.justAuthenticated && opts.biometricAvailable && !opts.biometricEnabled;
}
