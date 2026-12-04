import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCollections } from '@/api/catalog/collections';
import { colors } from '@/theme/colors';

import { CollectionCard } from './CollectionCard';

export function CollectionsView() {
  const { data = [], isLoading } = useCollections();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.navigate('/'))} hitSlop={8} style={styles.back} accessibilityRole="button" accessibilityLabel="Retour">
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>Collections</Text>
      </View>
      <FlatList
        data={data}
        keyExtractor={(c) => String(c.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <CollectionCard collection={item} wide />}
        ListEmptyComponent={
          isLoading ? <ActivityIndicator color={colors.primary} /> : <Text style={styles.empty}>Aucune collection pour le moment.</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, height: 56 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: 20, fontWeight: '700', color: colors.text },
  list: { gap: 12, padding: 16, paddingBottom: 32 },
  empty: { padding: 32, textAlign: 'center', color: colors.textMuted },
});
