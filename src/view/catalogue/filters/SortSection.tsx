import { SORT_LABELS, SORT_ORDER, type Sort } from '../constants';
import { FilterOption } from './FilterOption';
import { FilterSection } from './FilterSection';

/** Sort order; relevance is only offered when there is search text to rank by (as on the storefront). */
export function SortSection({ sort, hasQuery, onChange }: { sort: Sort; hasQuery: boolean; onChange: (sort: Sort) => void }) {
  return (
    <FilterSection title="Trier par" icon="swap-vertical">
      {SORT_ORDER.filter((s) => s !== 'relevance' || hasQuery).map((s) => (
        <FilterOption key={s} label={SORT_LABELS[s]} selected={s === sort} multiple={false} onPress={() => onChange(s)} />
      ))}
    </FilterSection>
  );
}
