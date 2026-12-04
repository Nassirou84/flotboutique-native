import { useState } from 'react';
import { Pressable, Text } from 'react-native';

import type { SearchFilter } from '@/api/product/products';

import { FACET_LABELS, MULTI_VALUE_FACETS } from '../constants';
import { FilterOption } from './FilterOption';
import { FilterSection, filterStyles as s } from './FilterSection';

type TermFacet = Extract<SearchFilter, { type: 'term' }>;

const ICONS: Record<string, 'grid-outline' | 'albums-outline' | 'pricetag-outline' | 'resize-outline'> = {
  category: 'grid-outline',
  subcategory: 'albums-outline',
  brand: 'pricetag-outline',
  size: 'resize-outline',
};

// Longer lists are folded behind "Voir N de plus", as on the storefront.
const VISIBLE_VALUES = 8;

type Props = { facet: TermFacet; chosen: string[]; onToggle: (value: string) => void };

/** A term facet (category, subcategory, brand, size...) with its values and counts for the current results. */
export function FacetTermSection({ facet, chosen, onToggle }: Props) {
  const [expanded, setExpanded] = useState(false);
  const multiple = facet.multiple || MULTI_VALUE_FACETS.includes(facet.name);
  // Chosen values stay visible past the fold.
  const values = expanded ? facet.values : facet.values.filter((v, i) => i < VISIBLE_VALUES || chosen.includes(v.value));
  const hidden = facet.values.length - values.length;

  return (
    <FilterSection title={FACET_LABELS[facet.name] ?? facet.name} icon={ICONS[facet.name] ?? 'list-outline'}>
      {values.map((v) => (
        <FilterOption
          key={v.value}
          label={v.value}
          count={v.count}
          selected={chosen.includes(v.value)}
          multiple={multiple}
          onPress={() => onToggle(v.value)}
        />
      ))}
      {expanded || hidden > 0 ? (
        <Pressable onPress={() => setExpanded(!expanded)} style={s.more} accessibilityRole="button">
          <Text style={s.moreText}>{expanded ? 'Voir moins' : `Voir ${hidden} de plus`}</Text>
        </Pressable>
      ) : null}
    </FilterSection>
  );
}
