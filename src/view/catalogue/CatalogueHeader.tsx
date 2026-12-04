import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { HomeHeader } from '@/components/HomeHeader';
import { SearchBar } from '@/components/SearchBar';

import { CatalogueResultsBar } from './CatalogueResultsBar';
import { CatalogueChips } from './CatalogueChips';
import type { Tag, Sort } from './constants';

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
  /** The related search being applied, if any. */
  selectedKeyword: string | null;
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
      <CatalogueChips
        tag={props.tag}
        onSelectTag={props.onSelectTag}
        keywords={props.keywords}
        selectedKeyword={props.selectedKeyword}
        onPressKeyword={props.onPressKeyword}
      />
      <CatalogueResultsBar count={props.resultCount} sort={props.sort} onCycleSort={props.onCycleSort} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { gap: 14, paddingTop: 8, paddingBottom: 12 },
  pad: { paddingHorizontal: 16 },
});
