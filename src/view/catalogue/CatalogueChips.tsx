import { CategoryChips } from '@/components/Chips';

import { KeywordChips } from './KeywordChips';
import { TAGS, type Tag } from './constants';

type Props = {
  tag: Tag;
  onSelectTag: (tag: Tag) => void;
  /** Related searches for the current results. */
  keywords: string[];
  /** The related search being applied, if any. */
  selectedKeyword: string | null;
  onPressKeyword: (keyword: string) => void;
  /** For a primary-colored background (the compact header). */
  onPrimary?: boolean;
};

/**
 * The catalogue's chip row, the same in the full and the compact header: "Tous les produits" (plus the tag a
 * shortcut opened the page with, so it shows and can be cleared), then the related searches.
 */
export function CatalogueChips({ tag, onSelectTag, keywords, selectedKeyword, onPressKeyword, onPrimary }: Props) {
  return (
    <CategoryChips
      options={TAGS.filter((t) => t.key === 'all' || t.key === tag)}
      // A selected related search takes the highlight from "Tous les produits".
      selected={selectedKeyword && tag === 'all' ? null : tag}
      onSelect={onSelectTag}
      onPrimary={onPrimary}>
      <KeywordChips large onPrimary={onPrimary} keywords={keywords} selected={selectedKeyword} onPress={onPressKeyword} />
    </CategoryChips>
  );
}
