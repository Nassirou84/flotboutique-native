import axios from '@/api/client';
import type { FingerprintComponents } from '@/auth/device';

// Device binding endpoints (/api/devices, DeviceController; /api/account/recovery-pin, RecoveryPinController).
// All need a signed-in user. Approve / deny / revoke, the approval list and the recovery PIN also need the
// request to be signed by a TRUSTED device key, which the API client does on every request.

export type DeviceStatus = 'trusted' | 'pending' | 'revoked';

export type DeviceSummary = {
  id: number;
  name: string;
  status: DeviceStatus;
  deviceType: 'web' | 'mobile' | null;
  platform: string | null;
  userAgent: string | null;
  language: string | null;
  timeZone: string | null;
  keyBound: boolean;
  /** A 2FA/email code was confirmed on it: it may sign in, but not pay. */
  loginVerified?: boolean;
  /** Waiting period: the device becomes trusted (may pay) at this date. */
  trustScheduledAt?: string | null;
  trustScheduledReason?: 'email_verification' | 'support_recovery' | null;
  lastSeenAt: string | null;
  trustedAt: string | null;
  createdAt: string | null;
  current?: boolean;
};

export type BlockedTransactionItem = { productUid: string | null; title: string | null; quantity: number; unitPrice: number };

export type BlockedTransaction = {
  uid: string;
  status: 'pending' | 'approved' | 'denied' | 'expired';
  reason: string;
  amount: number;
  currency: string | null;
  paymentMethod: string | null;
  items: BlockedTransactionItem[];
  createdAt: string;
  expiresAt: string;
  device: DeviceSummary | null;
};

export type CurrentDeviceStatus = {
  success: boolean;
  proof: string;
  device: DeviceSummary | null;
  trusted: boolean;
  hasTrustedDevice: boolean;
  canVerifyByEmail: boolean;
  trustScheduledAt?: string | null;
};

/** Body returned by initialize-payment when this device is not allowed to pay. */
export type DeviceBlockedError = {
  success: false;
  deviceBlocked: true;
  message: string;
  blockedTransactionUid?: string;
  trustScheduledAt?: string;
  expiresAt?: string;
  canVerifyByEmail?: boolean;
  device?: DeviceSummary;
};

export const isDeviceBlockedError = (error: unknown): error is DeviceBlockedError =>
  !!error && typeof error === 'object' && (error as DeviceBlockedError).deviceBlocked === true;

export const getCurrentDevice = async (fingerprint?: FingerprintComponents | null): Promise<CurrentDeviceStatus> =>
  (await axios.post('/devices/current', { fingerprint: fingerprint ?? undefined })).data;

export const listDevices = async (): Promise<DeviceSummary[]> => (await axios.get('/devices')).data.devices ?? [];

export const getApprovalRequests = async (): Promise<{ requests: BlockedTransaction[]; awaitingTrust: DeviceSummary[]; trusted: boolean }> => {
  const { data } = await axios.get('/devices/approval-requests');
  return { requests: data.requests ?? [], awaitingTrust: data.awaitingTrust ?? [], trusted: !!data.trusted };
};

export const approveBlockedTransaction = async (uid: string) =>
  (await axios.post(`/devices/approval-requests/${encodeURIComponent(uid)}/approve`, {})).data;

export const denyBlockedTransaction = async (uid: string) =>
  (await axios.post(`/devices/approval-requests/${encodeURIComponent(uid)}/deny`, {})).data;

/** Blocks a device: its sessions end at once and its payments are refused. */
export const revokeDevice = async (id: number) => (await axios.post(`/devices/${id}/revoke`, {})).data;

/** Trusts a pending device right away, skipping its waiting period (from a trusted device only). */
export const approveDevice = async (id: number) => (await axios.post(`/devices/${id}/approve`, {})).data;

export const sendDeviceVerificationCode = async () => (await axios.post('/devices/current/verify-email/send', {})).data;

/** Starts this device's waiting period; resolves with { trustScheduledAt }. */
export const confirmDeviceVerificationCode = async (code: string): Promise<{ success: boolean; message: string; trustScheduledAt?: string | null }> =>
  (await axios.post('/devices/current/verify-email/confirm', { code })).data;

/** 6-digit PIN support asks for if every trusted device is lost. Set or removed from a trusted device only. */
export const setRecoveryPin = async (pin: string) => (await axios.post('/account/recovery-pin', { pin })).data;

export const removeRecoveryPin = async () => (await axios.delete('/account/recovery-pin')).data;
