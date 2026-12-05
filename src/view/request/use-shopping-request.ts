import { useState } from 'react';

import type { PreferredContact, RequestPhoto, ShoppingRequest } from '@/api/request/shopping-request';
import { useCreateShoppingRequest } from '@/api/request/shopping-request';
import { useAuth } from '@/auth/auth-provider';
import { getErrorMessage } from '@/utils/errors';
import { notifyError } from '@/utils/notify';
import type { User } from '@/types/user';

import { validateContact, validateItem, type RequestStep } from './constants';

const addressFromUser = (user: User | null) => {
  if (!user) return '';
  const saved = user.addresses?.find((a) => a.isDefault) ?? user.addresses?.[0];
  return [saved?.street ?? user.street, saved?.city ?? user.city, saved?.state ?? user.state].filter(Boolean).join(', ');
};

export function useShoppingRequest() {
  const { user } = useAuth();
  const [step, setStep] = useState<RequestStep>(1);

  const [images, setImages] = useState<RequestPhoto[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [fullName, setFullName] = useState(user ? [user.firstName, user.lastName].filter(Boolean).join(' ') : '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [preferredContact, setPreferredContact] = useState<PreferredContact>('email');
  const [address, setAddress] = useState(addressFromUser(user));

  const [itemErrors, setItemErrors] = useState<ReturnType<typeof validateItem>>({});
  const [contactErrors, setContactErrors] = useState<ReturnType<typeof validateContact>>({});
  const [result, setResult] = useState<ShoppingRequest | null>(null);

  const { mutateAsync, isPending } = useCreateShoppingRequest();

  const submit = async () => {
    try {
      setResult(
        await mutateAsync({ title, description, quantity, fullName, email, phone, preferredContact, address, images }),
      );
    } catch (error) {
      notifyError(getErrorMessage(error, "Nous n'avons pas pu envoyer votre demande. Veuillez réessayer."), 'Envoi impossible');
    }
  };

  const next = () => {
    if (step === 1) {
      const errors = validateItem(title, description, images.length);
      setItemErrors(errors);
      if (Object.keys(errors).length > 0) return;
      setStep(2);
      return;
    }
    if (step === 2) {
      const errors = validateContact(fullName, email, phone, address);
      setContactErrors(errors);
      if (Object.keys(errors).length > 0) return;
      setStep(3);
      return;
    }
    submit();
  };

  return {
    step,
    setStep,
    next,
    images,
    setImages,
    title,
    setTitle,
    description,
    setDescription,
    quantity,
    setQuantity,
    fullName,
    setFullName,
    email,
    setEmail,
    phone,
    setPhone,
    preferredContact,
    setPreferredContact,
    address,
    setAddress,
    itemErrors,
    contactErrors,
    submitting: isPending,
    result,
  };
}

export type ShoppingRequestState = ReturnType<typeof useShoppingRequest>;
