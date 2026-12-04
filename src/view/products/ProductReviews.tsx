import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { REVIEW_TAG_LABELS, useGetProductRatings } from '@/api/review/ratings';
import { colors } from '@/theme/colors';
import { formatLongDate } from '@/utils/format';

import { Rating } from './Rating';

type Props = { productUid?: string; average: number; count: number };

/** The store's own customer reviews (moderated), five at a time. */
export function ProductReviews({ productUid, average, count }: Props) {
  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useGetProductRatings(count > 0 ? productUid : undefined);
  const reviews = data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Avis clients</Text>
      {count > 0 ? (
        <View style={styles.summary}>
          <Text style={styles.average}>{average.toFixed(1)}</Text>
          <View>
            <Rating value={average} />
            <Text style={styles.muted}>{count} avis</Text>
          </View>
        </View>
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Aucun avis pour le moment.</Text>
          <Text style={styles.muted}>Vous avez acheté ce produit ? Donnez votre avis depuis votre commande.</Text>
        </View>
      )}

      {isLoading ? <ActivityIndicator color={colors.primary} /> : null}

      {reviews.map((review) => (
        <View key={review.uid} style={styles.review}>
          <View style={styles.reviewTop}>
            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Ionicons key={n} name={review.rate >= n ? 'star' : 'star-outline'} size={13} color={colors.star} />
              ))}
            </View>
            <Text style={styles.muted}>{formatLongDate(review.createdAt ?? undefined)}</Text>
          </View>
          {review.author ? <Text style={styles.author}>{review.author}</Text> : null}
          {review.content ? <Text style={styles.content}>{review.content}</Text> : null}
          {review.tags.length > 0 ? (
            <View style={styles.tags}>
              {review.tags.map((tag) => (
                <Text key={tag} style={styles.tag}>
                  {REVIEW_TAG_LABELS[tag] ?? tag}
                </Text>
              ))}
            </View>
          ) : null}
          {review.images.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.photos}>
              {review.images.map((uri) => (
                <Image key={uri} source={{ uri }} style={styles.photo} contentFit="cover" />
              ))}
            </ScrollView>
          ) : null}
        </View>
      ))}

      {hasNextPage ? (
        <Pressable onPress={() => fetchNextPage()} disabled={isFetchingNextPage} style={styles.more} accessibilityRole="button">
          {isFetchingNextPage ? <ActivityIndicator color={colors.primary} /> : <Text style={styles.moreText}>Voir plus d’avis</Text>}
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12, paddingHorizontal: 16 },
  title: { fontSize: 16, fontWeight: '700', color: colors.text },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  average: { fontSize: 36, fontWeight: '800', color: colors.text },
  muted: { fontSize: 12, color: colors.textMuted },
  empty: { gap: 4, padding: 14, borderRadius: 12, backgroundColor: colors.surface },
  emptyTitle: { fontSize: 14, fontWeight: '600', color: colors.text },
  review: { gap: 6, padding: 14, borderRadius: 12, backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
  reviewTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stars: { flexDirection: 'row', gap: 1 },
  author: { fontSize: 13, fontWeight: '700', color: colors.text },
  content: { fontSize: 14, lineHeight: 20, color: colors.text },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { fontSize: 11, fontWeight: '600', color: colors.primary, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, overflow: 'hidden', backgroundColor: colors.primarySoft },
  photos: { gap: 8 },
  photo: { width: 72, height: 72, borderRadius: 8, backgroundColor: colors.imageBg },
  more: { height: 44, borderRadius: 10, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  moreText: { fontSize: 14, fontWeight: '700', color: colors.primary },
});
