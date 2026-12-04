import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useRef, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  AUTOCOMPLETE_MIN_LENGTH,
  addressErrorCode,
  getPlaceAddress,
  reverseGeocode,
  useAddressAutocomplete,
  type AddressSuggestion,
  type ResolvedAddress,
} from '@/api/address/address';
import { colors } from '@/theme/colors';
import { AuthField } from '@/view/auth/AuthField';

/** The address fields this field reads and fills. `city` is the commune, `state` the city above it (as the API). */
export type StreetAddressValues = {
  street: string;
  city: string;
  state: string;
  country?: string;
  /** Device position, in decimal degrees, kept with the address for the delivery. */
  lat?: number;
  lng?: number;
};
export type StreetAddressPatch = Partial<StreetAddressValues>;

type Props = {
  values: StreetAddressValues;
  /** Called with only the fields that change. */
  onChange: (patch: StreetAddressPatch) => void;
  label?: string;
  placeholder?: string;
  variant?: 'card' | 'plain';
  error?: string;
};

// The storefront's wording, adapted to a phone.
const MESSAGES = {
  locating: 'Récupération de votre position…',
  findingAddress: 'Recherche de votre adresse…',
  denied: "L'accès à la position a été refusé. Autorisez-le dans les réglages de votre téléphone puis réessayez.",
  timeout: 'La récupération de votre position a pris trop de temps. Veuillez réessayer.',
  unavailable: 'Votre position est indisponible pour le moment. Veuillez réessayer.',
  addressNotFound: 'Aucune adresse trouvée à votre position. Veuillez compléter les champs vous-même.',
  tooManyRequests: 'Trop de recherches de position. Patientez une minute puis réessayez.',
  addressFailed: 'Impossible de trouver votre adresse pour le moment. Votre position est enregistrée ; veuillez compléter les champs vous-même.',
  searching: "Recherche d'adresses…",
  noSuggestions: 'Aucune adresse correspondante. Continuez à saisir ou entrez-la manuellement.',
  suggestionsFailed: "Les suggestions sont indisponibles pour le moment. Vous pouvez saisir l'adresse manuellement.",
  accuracyNote:
    'Les suggestions et votre position peuvent être moins précises dans les quartiers peu couverts par les cartes. Vérifiez l’adresse et complétez les informations manquantes.',
};

const GPS_TIMEOUT_MS = 15_000;

/** Keeps only the fields that have a value, so a lookup never blanks what the customer typed. */
const filled = (patch: StreetAddressPatch): StreetAddressPatch =>
  Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined && v !== null && v !== '')) as StreetAddressPatch;

const fromResolved = (a: ResolvedAddress): StreetAddressPatch =>
  filled({ street: a.street ?? undefined, city: a.city ?? undefined, state: a.state ?? undefined, country: a.country ?? undefined });

/** Without place details, the suggestion's "area, city, country" text is split on commas (as on the storefront). */
const fromSuggestion = (s: AddressSuggestion): StreetAddressPatch => {
  const parts = (s.secondaryText ?? '').split(',').map((p) => p.trim()).filter(Boolean);
  const rest = parts.slice(0, -1);
  return filled({ street: s.mainText || s.description, city: rest[0], state: rest[1], country: parts[parts.length - 1] });
};

const withTimeout = <T,>(promise: Promise<T>, ms: number) =>
  Promise.race([promise, new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))]);

/**
 * Street field with address suggestions while typing and a "use my current location" button that fills street,
 * commune, city and country from the device's position. Shared by checkout and the saved addresses.
 */
export function StreetAddressField({ values, onChange, label = 'Adresse', placeholder = 'Commencez à saisir votre adresse…', variant, error }: Props) {
  // Only what the customer types is searched, never values filled by code.
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [step, setStep] = useState<'gps' | 'address' | 'place' | null>(null);
  const [message, setMessage] = useState<{ text: string; settings?: boolean } | null>(null);
  // Ignores a lookup that finishes after a newer one started.
  const lookupId = useRef(0);

  const { data: suggestions = [], pending, isError, sessionToken, endSession } = useAddressAutocomplete(query, { lat: values.lat, lng: values.lng });
  const busy = step !== null;
  const showSuggestions = focused && query.trim().length >= AUTOCOMPLETE_MIN_LENGTH && !busy;
  const hasPosition = typeof values.lat === 'number' && typeof values.lng === 'number';

  const pick = async (suggestion: AddressSuggestion) => {
    const id = ++lookupId.current;
    setQuery('');
    setMessage(null);
    // Show the picked text at once; the details then complete the other fields.
    onChange(fromSuggestion(suggestion));
    setStep('place');
    try {
      const place = await getPlaceAddress(suggestion.placeId, sessionToken());
      if (id !== lookupId.current) return;
      onChange({ ...fromResolved(place), lat: place.lat, lng: place.lng });
    } catch {
      // The split suggestion text stays: the customer checks it.
    } finally {
      endSession();
      if (id === lookupId.current) setStep(null);
    }
  };

  const locate = async () => {
    if (busy) return;
    const id = ++lookupId.current;
    setMessage(null);
    setQuery('');
    setStep('gps');
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (id !== lookupId.current) return;
      if (permission.status !== 'granted') {
        setMessage({ text: MESSAGES.denied, settings: !permission.canAskAgain });
        setStep(null);
        return;
      }
      const position = await withTimeout(Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }), GPS_TIMEOUT_MS);
      if (id !== lookupId.current) return;
      // ~1 m precision is plenty for a delivery address.
      const lat = Number(position.coords.latitude.toFixed(6));
      const lng = Number(position.coords.longitude.toFixed(6));
      onChange({ lat, lng });
      setStep('address');
      try {
        const found = await reverseGeocode(lat, lng);
        if (id !== lookupId.current) return;
        // The apartment / suite is never known from a position, so it is left as typed.
        onChange(fromResolved(found));
      } catch (lookupError) {
        if (id !== lookupId.current) return;
        // The position is kept: the customer completes the fields by hand.
        const code = addressErrorCode(lookupError);
        setMessage({
          text: code === 'address_not_found' ? MESSAGES.addressNotFound : code === 'too_many_requests' ? MESSAGES.tooManyRequests : MESSAGES.addressFailed,
        });
      }
    } catch (gpsError) {
      if (id !== lookupId.current) return;
      setMessage({ text: gpsError instanceof Error && gpsError.message === 'timeout' ? MESSAGES.timeout : MESSAGES.unavailable });
    } finally {
      if (id === lookupId.current) setStep(null);
    }
  };

  const locateButton = (
    <Pressable
      onPress={locate}
      disabled={busy}
      hitSlop={6}
      style={[styles.locate, hasPosition && styles.locateSet]}
      accessibilityRole="button"
      accessibilityLabel="Utiliser ma position actuelle"
      accessibilityState={{ busy, selected: hasPosition }}>
      {step === 'gps' || step === 'address' ? (
        <ActivityIndicator size="small" color={colors.primary} />
      ) : (
        <Ionicons name={hasPosition ? 'locate' : 'locate-outline'} size={20} color={hasPosition ? colors.green : colors.primary} />
      )}
    </Pressable>
  );

  return (
    <View style={styles.wrap}>
      <AuthField
        variant={variant}
        label={label}
        value={values.street}
        onChangeText={(value) => {
          onChange({ street: value });
          setQuery(value);
        }}
        onFocus={() => setFocused(true)}
        // Delay so a tap on a suggestion lands before the list closes.
        onBlur={() => setTimeout(() => setFocused(false), 200)}
        placeholder={placeholder}
        autoCapitalize="sentences"
        autoCorrect={false}
        autoComplete="off"
        textContentType="streetAddressLine1"
        returnKeyType="next"
        error={error}
        left={<Ionicons name="home-outline" size={18} color={colors.textMuted} />}
        right={locateButton}
      />

      {showSuggestions ? (
        <View style={styles.list} accessibilityRole="list">
          {suggestions.length === 0 ? (
            <View style={styles.status}>
              {pending ? <ActivityIndicator size="small" color={colors.textMuted} /> : null}
              <Text style={styles.statusText}>{pending ? MESSAGES.searching : isError ? MESSAGES.suggestionsFailed : MESSAGES.noSuggestions}</Text>
            </View>
          ) : (
            suggestions.map((s) => (
              <Pressable
                key={s.placeId}
                onPress={() => pick(s)}
                style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}
                accessibilityRole="button"
                accessibilityLabel={s.description}>
                <Ionicons name="location-outline" size={18} color={colors.textMuted} style={styles.pin} />
                <View style={styles.itemText}>
                  <Text style={styles.main} numberOfLines={1}>
                    {s.mainText || s.description}
                  </Text>
                  {s.secondaryText ? (
                    <Text style={styles.secondary} numberOfLines={1}>
                      {s.secondaryText}
                    </Text>
                  ) : null}
                </View>
              </Pressable>
            ))
          )}
        </View>
      ) : null}

      {step === 'gps' || step === 'address' ? (
        <Text style={styles.statusText}>{step === 'gps' ? MESSAGES.locating : MESSAGES.findingAddress}</Text>
      ) : message ? (
        <View style={styles.messageRow}>
          <Text style={styles.error}>{message.text}</Text>
          {message.settings ? (
            <Pressable onPress={() => Linking.openSettings()} hitSlop={6} accessibilityRole="button">
              <Text style={styles.settings}>Ouvrir les réglages</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {/* Map data is thin in some neighbourhoods: ask to check what was filled. */}
      <Text style={styles.note}>{MESSAGES.accuracyNote}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  locate: { width: 34, height: 34, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginRight: -6 },
  locateSet: { backgroundColor: colors.greenSoft },
  list: {
    overflow: 'hidden',
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  item: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingHorizontal: 12, paddingVertical: 10 },
  itemPressed: { backgroundColor: colors.primarySoft },
  pin: { marginTop: 1 },
  itemText: { flex: 1, minWidth: 0 },
  main: { fontSize: 14, fontWeight: '600', color: colors.text },
  secondary: { marginTop: 1, fontSize: 12, color: colors.textMuted },
  status: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12 },
  statusText: { flexShrink: 1, fontSize: 12, color: colors.textMuted },
  messageRow: { gap: 4 },
  error: { fontSize: 12, fontWeight: '600', color: colors.danger },
  settings: { fontSize: 12, fontWeight: '700', color: colors.primary },
  note: { fontSize: 11, lineHeight: 15, color: colors.textMuted },
});
