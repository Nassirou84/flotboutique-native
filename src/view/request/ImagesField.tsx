import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';
import { notifyError } from '@/utils/notify';
import type { RequestPhoto } from '@/api/request/shopping-request';

import { MAX_IMAGES } from './constants';

type Props = { images: RequestPhoto[]; onChange: (images: RequestPhoto[]) => void; error?: string };

const extensionToType: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif' };

/** `fileName`/`mimeType` can be missing (iOS), so fall back to the URI's extension. */
const toPhoto = (asset: ImagePicker.ImagePickerAsset, index: number): RequestPhoto => {
  const extension = asset.uri.split('.').pop()?.toLowerCase() ?? 'jpg';
  return {
    uri: asset.uri,
    name: asset.fileName ?? `photo-${Date.now()}-${index}.${extension}`,
    type: asset.mimeType ?? extensionToType[extension] ?? 'image/jpeg',
  };
};

/** Up to `MAX_IMAGES` photos for the shopping request: required by the API, at least one. */
export function ImagesField({ images, onChange, error }: Props) {
  const remaining = MAX_IMAGES - images.length;

  const pick = async () => {
    if (remaining <= 0) return;
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      notifyError('Autorisez l’accès à vos photos pour joindre des images.', 'Photos indisponibles');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: remaining,
      quality: 0.7,
    });
    if (result.canceled) return;
    onChange([...images, ...result.assets.map((asset, i) => toPhoto(asset, images.length + i))]);
  };

  const remove = (uri: string) => onChange(images.filter((image) => image.uri !== uri));

  return (
    <View style={styles.wrap}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>Ajouter des images (obligatoire)</Text>
        <Text style={styles.count}>
          {images.length}/{MAX_IMAGES}
        </Text>
      </View>

      <View style={styles.grid}>
        {images.map((image) => (
          <View key={image.uri} style={styles.thumbWrap}>
            <Image source={{ uri: image.uri }} style={styles.thumb} contentFit="cover" />
            <Pressable
              onPress={() => remove(image.uri)}
              style={styles.remove}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel="Retirer cette image">
              <Ionicons name="close" size={14} color="#fff" />
            </Pressable>
          </View>
        ))}
        {remaining > 0 ? (
          <Pressable onPress={pick} style={[styles.thumb, styles.add]} accessibilityRole="button" accessibilityLabel="Parcourir les fichiers">
            <Ionicons name="camera-outline" size={22} color={colors.primary} />
            <Text style={styles.addText}>Parcourir</Text>
          </Pressable>
        ) : null}
      </View>

      <Text style={styles.hint}>Formats pris en charge : JPEG, PNG, WEBP · 5 images maximum</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const THUMB_SIZE = 84;

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  labelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontSize: 13, fontWeight: '700', color: colors.text },
  count: { fontSize: 12, fontWeight: '600', color: colors.textMuted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  thumbWrap: { width: THUMB_SIZE, height: THUMB_SIZE },
  thumb: { width: THUMB_SIZE, height: THUMB_SIZE, borderRadius: 10 },
  remove: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.danger,
  },
  add: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  addText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  hint: { fontSize: 12, color: colors.textMuted },
  error: { fontSize: 12.5, color: colors.danger },
});
