import type { Ionicons } from '@expo/vector-icons';

// Categories carry a web icon name (iconify); pick a close native one from the title, else a generic one.
const ICONS: [RegExp, keyof typeof Ionicons.glyphMap][] = [
  [/mode|vêtement|chaussure/i, 'shirt-outline'],
  [/téléphone|smartphone|mobile/i, 'phone-portrait-outline'],
  [/informatique|ordinateur|laptop/i, 'laptop-outline'],
  [/électronique|high-tech|tv|audio/i, 'tv-outline'],
  [/maison|cuisine|déco/i, 'home-outline'],
  [/beauté|santé|cosmétique/i, 'sparkles-outline'],
  [/sport/i, 'football-outline'],
  [/jeu|jouet|enfant|bébé/i, 'game-controller-outline'],
  [/auto|moto/i, 'car-outline'],
];

export const categoryIcon = (title: string) => ICONS.find(([re]) => re.test(title))?.[1] ?? 'grid-outline';
