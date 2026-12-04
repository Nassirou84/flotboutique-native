import type { SearchFilter } from '@/api/product/products';

/** "1 produit", "12 produits" (French: 0 and 1 are singular). */
export const productCount = (n: number) => `${n} produit${n > 1 ? 's' : ''}`;

/** Count of a yes/no facet, null when the search did not return it. */
export const booleanCount = (facets: SearchFilter[], name: string): number | null => {
  const facet = facets.find((f) => f.name === name);
  return facet?.type === 'boolean' ? facet.count : null;
};

/** Values (with counts) of a term facet; empty when the search did not return it. */
export const termValues = (facets: SearchFilter[], name: string): { value: string; count: number }[] => {
  const facet = facets.find((f) => f.name === name);
  return facet?.type === 'term' ? facet.values : [];
};

/** Count of one value of a term facet: 0 when absent, null when the facet itself is missing. */
export const termCount = (facets: SearchFilter[], name: string, value: string): number | null => {
  const facet = facets.find((f) => f.name === name);
  if (facet?.type !== 'term') return null;
  return facet.values.find((v) => v.value === value)?.count ?? 0;
};

export const countMap = (facets: SearchFilter[], name: string) => new Map(termValues(facets, name).map((v) => [v.value, v.count]));
