import type { SearchFilter } from '@/api/product/products';

import { FLAG_LABELS } from '../constants';
import { FilterOption } from './FilterOption';
import { FilterSection } from './FilterSection';

type BooleanFacet = Extract<SearchFilter, { type: 'boolean' }>;

type Props = { facets: BooleanFacet[]; chosen: string[]; onToggle: (name: string) => void };

/** The yes/no facets grouped under "Plus de filtres" (new arrivals, Flot Care, on deal...), with their counts. */
export function FacetFlagsSection({ facets, chosen, onToggle }: Props) {
  if (facets.length === 0) return null;
  return (
    <FilterSection title="Plus de filtres" icon="options-outline">
      {facets.map((facet) => (
        <FilterOption
          key={facet.name}
          label={FLAG_LABELS[facet.name] ?? facet.name}
          count={facet.count}
          selected={chosen.includes(facet.name)}
          multiple
          onPress={() => onToggle(facet.name)}
        />
      ))}
    </FilterSection>
  );
}
