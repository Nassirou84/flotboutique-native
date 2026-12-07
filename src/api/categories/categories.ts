import { useQuery } from '@tanstack/react-query';

import axios from '@/api/client';
import type { Category } from '@/types/category';

export const getCategories = async (signal?: AbortSignal): Promise<Category[]> => {
  const response = await axios.get('/categories', { signal });
  return response.data['member'];
};

export const useGetCategories = () => useQuery({ queryKey: ['GET_CATEGORY_ALL'], queryFn: ({ signal }) => getCategories(signal) });
