import { useMutation } from '@tanstack/react-query';

import axios from '@/api/client';

export type PreferredContact = 'email' | 'sms' | 'whatsapp';

/** A picked photo, ready to append to the multipart body. */
export type RequestPhoto = { uri: string; name: string; type: string };

export type ShoppingRequestPayload = {
  title: string;
  description: string;
  quantity: number;
  fullName: string;
  email: string;
  phone: string;
  preferredContact: PreferredContact;
  address: string;
  images: RequestPhoto[];
};

/** Shape of `ShoppingRequest` (`shopping_request:read`). */
export type ShoppingRequest = {
  uid: string;
  title: string;
  description: string;
  quantity: number;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  preferredContact: string;
  status: string;
  images: string[];
  createdAt: string;
};

/** POST /shopping_requests/create (multipart, public — the signed-in customer is attached server-side). */
const createShoppingRequest = async (payload: ShoppingRequestPayload): Promise<ShoppingRequest> => {
  const form = new FormData();
  payload.images.forEach((image, index) => {
    form.append(`images-${index}`, { uri: image.uri, name: image.name, type: image.type } as unknown as Blob);
  });
  form.append('title', payload.title);
  form.append('description', payload.description);
  form.append('quantity', String(payload.quantity));
  form.append('fullName', payload.fullName);
  form.append('email', payload.email);
  form.append('phone', payload.phone);
  form.append('preferredContact', payload.preferredContact);
  form.append('address', payload.address);

  const { data } = await axios.post('/shopping_requests/create', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

export const useCreateShoppingRequest = () => useMutation({ mutationFn: createShoppingRequest });
