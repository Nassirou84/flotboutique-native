import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/theme/colors';

import { ContactChannelCard, type ContactChannel } from './ContactChannelCard';

const CHANNELS: ContactChannel[] = [
  {
    key: 'whatsapp',
    icon: 'logo-whatsapp',
    tag: 'Le + rapide',
    title: 'WhatsApp',
    value: '+225 07 00 00 00 00',
    desc: 'Échangez en direct avec un conseiller. Réponse moyenne en moins de 3 minutes.',
    cta: 'Ouvrir WhatsApp',
    url: 'https://wa.me/2250700000000',
    tint: colors.green,
    tintSoft: colors.greenSoft,
  },
  {
    key: 'phone',
    icon: 'call-outline',
    tag: 'Lun–Sam',
    title: 'Appelez-nous',
    value: '+225 27 00 00 00 00',
    desc: 'Du lundi au samedi, de 8h à 20h sans interruption.',
    cta: 'Appeler maintenant',
    url: 'tel:+2252700000000',
    tint: colors.primary,
    tintSoft: colors.primarySoft,
  },
  {
    key: 'email',
    icon: 'mail-outline',
    tag: '24h',
    title: 'E-mail',
    value: 'support@flotboutique.ci',
    desc: 'Écrivez-nous à tout moment — nous répondons sous 24 heures.',
    cta: 'Envoyer un e-mail',
    url: 'mailto:support@flotboutique.ci',
    tint: colors.orange,
    tintSoft: colors.orangeSoft,
  },
];

export function ContactView() {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.navigate('/compte'))}
          hitSlop={8}
          style={styles.back}
          accessibilityRole="button"
          accessibilityLabel="Retour">
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>Contacter le support</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.online}>
          <View style={styles.dot} />
          <Text style={styles.onlineText}>Support en ligne — réponse en moins de 3 min</Text>
        </View>
        <Text style={styles.subtitle}>
          Besoin d’aide pour vos commandes, la livraison, les retours ou la garantie ? Notre équipe est basée à Abidjan et prête à
          vous assister.
        </Text>

        {CHANNELS.map((channel) => (
          <ContactChannelCard key={channel.key} channel={channel} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, height: 56 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: 20, fontWeight: '700', color: colors.text },
  content: { gap: 12, padding: 16, paddingBottom: 32 },
  online: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: colors.greenSoft,
  },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.green },
  onlineText: { fontSize: 11.5, fontWeight: '700', color: colors.green },
  subtitle: { fontSize: 13.5, lineHeight: 19, color: colors.textMuted, marginBottom: 4 },
});
