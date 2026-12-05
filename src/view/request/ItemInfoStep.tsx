import { StyleSheet, Text, TextInput, View } from 'react-native';

import type { RequestPhoto } from '@/api/request/shopping-request';
import { colors } from '@/theme/colors';
import { AuthField } from '@/view/auth';

import type { ItemErrors } from './constants';
import { ImagesField } from './ImagesField';
import { QuantityField } from './QuantityField';
import { RequestCard } from './RequestCard';

type Props = {
  images: RequestPhoto[];
  onChangeImages: (images: RequestPhoto[]) => void;
  title: string;
  onChangeTitle: (title: string) => void;
  description: string;
  onChangeDescription: (description: string) => void;
  quantity: number;
  onChangeQuantity: (quantity: number) => void;
  errors: ItemErrors;
};

export function ItemInfoStep({
  images,
  onChangeImages,
  title,
  onChangeTitle,
  description,
  onChangeDescription,
  quantity,
  onChangeQuantity,
  errors,
}: Props) {
  return (
    <View style={styles.stack}>
      <RequestCard title="Informations sur l'article" subtitle="Dites-nous ce que vous recherchez, nous nous occupons du reste.">
        <ImagesField images={images} onChange={onChangeImages} error={errors.images} />

        <AuthField
          variant="plain"
          label="Nom de l'article / Titre"
          value={title}
          onChangeText={onChangeTitle}
          placeholder="ex. iPhone 15 Pro Max"
          autoCapitalize="sentences"
          returnKeyType="next"
          error={errors.title}
        />

        <View style={styles.field}>
          <Text style={styles.label}>Description détaillée (taille, couleur, etc.)</Text>
          <TextInput
            value={description}
            onChangeText={onChangeDescription}
            placeholder="ex. iPhone 15 Pro Max, couleur argent, 256 Go, état neuf, avec accessoires d'origine."
            placeholderTextColor={colors.strike}
            multiline
            numberOfLines={5}
            style={[styles.textarea, !!errors.description && styles.textareaError]}
          />
          {errors.description ? <Text style={styles.error}>{errors.description}</Text> : null}
        </View>

        <QuantityField quantity={quantity} onChange={onChangeQuantity} />
      </RequestCard>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 16 },
  field: { gap: 8 },
  label: { fontSize: 13, fontWeight: '700', color: colors.text },
  textarea: {
    minHeight: 110,
    padding: 14,
    borderRadius: 8,
    backgroundColor: colors.surface,
    fontSize: 16,
    color: colors.text,
    textAlignVertical: 'top',
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  textareaError: { borderWidth: 1, borderColor: colors.danger },
  error: { fontSize: 12.5, color: colors.danger },
});
