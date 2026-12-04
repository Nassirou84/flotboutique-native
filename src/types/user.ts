export type UserRole = 'ROLE_ADMIN' | 'ROLE_SUPERADMIN' | 'ROLE_USER';

export type Address = {
  isDefault: boolean;
  street: string;
  suite?: string;
  city: string;
  state: string;
  country?: string;
  /** Position captured on the device (or from the picked suggestion), kept for the delivery. */
  lat?: number;
  lng?: number;
};

export type ShippingAddress = {
  fullName: string;
  phone: string;
  street: string;
  suite?: string;
  city: string;
  state: string;
  country?: string;
  /** Position captured on the device (or from the picked suggestion); the API stores it on the order. */
  lat?: number;
  lng?: number;
  email: string;
  shippingOption: 'free' | 'express';
};

export type TrustedDevice = {
  id: string;
  language: string;
  platform: string;
  timeZone: string;
  userAgent: string;
  createdAt: string;
  /** Device binding: base64url SHA-256 of the device's public key, when it holds one. */
  keyId?: string | null;
  status?: 'trusted' | 'pending' | 'revoked';
  name?: string | null;
  deviceType?: 'web' | 'mobile' | null;
  lastSeenAt?: string | null;
  trustedAt?: string | null;
  loginVerifiedAt?: string | null;
  trustScheduledAt?: string | null;
  trustScheduledReason?: 'email_verification' | 'support_recovery' | null;
};

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role?: UserRole[];
  createdAt?: string;
  phone?: string;
  what3words?: string;
  street?: string;
  city?: string;
  state?: string;
  country?: string;
  addresses?: Address[];
  twoFactor?: boolean;
  twoFactorContactMethod?: 'email' | 'text';
  trustedDevices?: TrustedDevice[];
  /** Store credit (refunds, returns), in the base currency. Sent at login. */
  creditBalance?: number;
  /** Account-level delivery PIN, for deliveries assigned before per-order PINs. */
  deliveryPin?: string | null;
  /** Whether an account recovery PIN is set. */
  recoveryPinSet?: boolean;
}
