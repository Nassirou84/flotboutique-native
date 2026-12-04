import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { CategoryChips } from '@/components/Chips';
import { HomeHeader } from '@/components/HomeHeader';
import { SearchBar } from '@/components/SearchBar';

import { CatalogueResultsBar } from './CatalogueResultsBar';
import { RelatedSearches } from './RelatedSearches';
import { TAGS, type Tag, type Sort } from './constants';

type Props = {
  query: string;
  onChangeQuery: (q: string) => void;
  tag: Tag;
  onSelectTag: (c: Tag) => void;
  resultCount: number;
  sort: Sort;
  onCycleSort: () => void;
  activeFilters: number;
  onPressFilters: () => void;
  /** Related searches for the current results, shown under the search bar. */
  keywords: string[];
  onPressKeyword: (keyword: string) => void;
};

export function CatalogueHeader(props: Props) {
  return (
    <View style={styles.header}>
      <View style={styles.pad}>
        <HomeHeader title="Catalogue" />
      </View>
      <View style={styles.pad}>
        <SearchBar
          value={props.query}
          onChangeText={props.onChangeQuery}
          onPress={() => router.push({ pathname: '/recherche', params: props.query ? { q: props.query } : undefined })}
          activeFilters={props.activeFilters}
          onPressFilters={props.onPressFilters}
        />
      </View>
      {props.keywords.length > 0 ? (
        <View style={styles.related}>
          <RelatedSearches keywords={props.keywords} onPress={props.onPressKeyword} />
        </View>
      ) : null}
      <CategoryChips options={TAGS} selected={props.tag} onSelect={props.onSelectTag} />
      <CatalogueResultsBar count={props.resultCount} sort={props.sort} onCycleSort={props.onCycleSort} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { gap: 14, paddingTop: 8, paddingBottom: 12 },
  pad: { paddingHorizontal: 16 },
  // Pulled up closer to the search bar it belongs to; chips line up with the 16 pt margin.
  related: { marginTop: -6, marginHorizontal: 4 },
});
