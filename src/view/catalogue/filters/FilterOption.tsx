import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text } from 'react-native';

import { colors } from '@/theme/colors';

import { filterStyles as s } from './FilterSection';

type Props = {
  label: string;
  /** Results with this value (from the search engine); hidden when unknown. */
  count?: number;
  selected: boolean;
  /** Checkbox (several values) or radio (one value). */
  multiple: boolean;
  onPress: () => void;
};

/** One value of a filter. An unchosen value without results is disabled: it would only empty the list. */
export function FilterOption({ label, count, selected, multiple, onPress }: Props) {
  const disabled = !selected && count === 0;
  const icon = multiple ? (selected ? 'checkbox' : 'square-outline') : selected ? 'radio-button-on' : 'radio-button-off';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[s.option, selected && s.optionSelected, disabled && s.optionDisabled]}
      accessibilityRole={multiple ? 'checkbox' : 'radio'}
      accessibilityState={{ checked: multiple ? selected : undefined, selected: multiple ? undefined : selected, disabled }}
      accessibilityLabel={count != null ? `${label}, ${count} produits` : label}>
      <Ionicons name={icon} size={20} color={selected ? colors.primary : colors.strike} />
      <Text style={[s.optionText, selected && s.optionTextActive]} numberOfLines={1}>
        {label}
      </Text>
      {count != null ? <Text style={s.count}>{count}</Text> : null}
    </Pressable>
  );
}
