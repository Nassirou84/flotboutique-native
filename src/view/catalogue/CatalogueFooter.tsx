import { StyleSheet, View } from 'react-native';

import { ReturnPolicyBanner } from '@/components/ReturnPolicyBanner';

import { CatalogueListSkeleton } from './CatalogueProductSkeleton';

export function CatalogueFooter({ loadingMore }: { loadingMore: boolean }) {
  return (
    <View>
      {/* The next page's rows, as placeholders, right where they will appear. */}
      {loadingMore ? <CatalogueListSkeleton count={2} /> : null}
      <View style={styles.footer}>
        <ReturnPolicyBanner />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: { paddingHorizontal: 16, paddingTop: 16 },
});
