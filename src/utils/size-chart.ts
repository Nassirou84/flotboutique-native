import type { SizeType } from '@/types/product';
import { KIDS_SHOE_EU_TO_US, SHOE_EU_TO_US, SIZES_BY_TYPE } from './size';

/** A size chart: column headers and one row per size, its first cell being the size as sold. */
export interface SizeChart {
  columns: string[];
  rows: string[][];
}

/** Foot length (cm) of an EU shoe size: EU = 1.5 × (foot length + 1.5 cm). */
const footLengthCm = (eu: number): string => (eu / 1.5 - 1.5).toFixed(1);

const range = (from: number, to: number): string => `${from}–${to}`;

// Adult tops and dresses: EU size, chest and waist (cm). Indicative: brands differ.
const CLOTHING: Record<string, [string, number, number, number, number]> = {
  XXS: ['32', 76, 80, 60, 64],
  XS: ['34', 80, 84, 64, 68],
  S: ['36–38', 84, 92, 68, 76],
  M: ['40–42', 92, 100, 76, 84],
  L: ['44–46', 100, 108, 84, 92],
  XL: ['48–50', 108, 116, 92, 100],
  XXL: ['52–54', 116, 124, 100, 108],
  '3XL': ['56–58', 124, 132, 108, 116],
  '4XL': ['60–62', 132, 140, 116, 124],
};

// Letter size closest to a waist in inches.
const pantsLetter = (inches: number): string =>
  inches <= 25 ? 'XXS' : inches <= 27 ? 'XS' : inches <= 29 ? 'S' : inches <= 32 ? 'M' : inches <= 35 ? 'L' : inches <= 38 ? 'XL' : inches <= 42 ? 'XXL' : '3XL';

// Baby: age, height (cm), weight (kg).
const BABY: Record<string, [string, string, string]> = {
  NB: ['0–1', '≤ 56', '≤ 4.5'],
  '0-3M': ['0–3', '56–62', '4.5–6'],
  '3-6M': ['3–6', '62–68', '6–8'],
  '6-9M': ['6–9', '68–72', '8–9'],
  '9-12M': ['9–12', '72–76', '9–10'],
  '12-18M': ['12–18', '76–83', '10–11.5'],
  '18-24M': ['18–24', '83–90', '11.5–13'],
};

// Kids: age (years) and height (cm).
const KIDS: Record<string, [string, string]> = {
  '2T': ['2', '86–92'],
  '3T': ['3', '92–98'],
  '4T': ['4', '98–104'],
  '5T': ['5', '104–110'],
  '6': ['6', '110–116'],
  '7': ['7', '116–122'],
  '8': ['8', '122–128'],
  '10': ['9–10', '128–140'],
  '12': ['11–12', '140–152'],
  '14': ['13–14', '152–158'],
  '16': ['15–16', '158–164'],
};

/** Every chart, by kind of size; each size is spelled as the product page sells it, so the picked one can be found. */
export const SIZE_CHARTS: Record<SizeType, SizeChart> = {
  clothing: {
    columns: ['Taille', 'EU', 'Tour de poitrine (cm)', 'Tour de taille (cm)'],
    rows: SIZES_BY_TYPE.clothing.map((size) => {
      const [eu, chestMin, chestMax, waistMin, waistMax] = CLOTHING[size];
      return [size, eu, range(chestMin, chestMax), range(waistMin, waistMax)];
    }),
  },
  pants: {
    columns: ['Tour de taille (po)', 'Tour de taille (cm)', 'Taille lettre'],
    rows: SIZES_BY_TYPE.pants.map((size) => [size, String(Math.round(Number(size) * 2.54)), pantsLetter(Number(size))]),
  },
  shoe: {
    columns: ['Taille', 'EU', 'US', 'Longueur du pied (cm)'],
    rows: SHOE_EU_TO_US.map(([eu, us]) => [`${eu}EU/${us}US`, String(eu), us, footLengthCm(eu)]),
  },
  baby_clothing: {
    columns: ['Taille', 'Âge (mois)', 'Taille (cm)', 'Poids (kg)'],
    rows: SIZES_BY_TYPE.baby_clothing.map((size) => [size, ...BABY[size]]),
  },
  kids_clothing: {
    columns: ['Taille', 'Âge (ans)', 'Taille (cm)'],
    rows: SIZES_BY_TYPE.kids_clothing.map((size) => [size, ...KIDS[size]]),
  },
  kids_shoe: {
    columns: ['Taille', 'EU', 'US', 'Longueur du pied (cm)'],
    rows: KIDS_SHOE_EU_TO_US.map(([eu, us]) => [`${eu}EU/${us}`, String(eu), us, footLengthCm(eu)]),
  },
};

/** The chart tabs, in this order, each with its own tip under the table. */
export const SIZE_CHART_TABS: { type: SizeType; label: string; tip: string }[] = [
  {
    type: 'clothing',
    label: 'Vêtements',
    tip: "Poitrine : mesurez à l'endroit le plus fort. Taille : à l'endroit le plus fin, au-dessus du nombril.",
  },
  {
    type: 'pants',
    label: 'Pantalons',
    tip: 'Mesurez votre tour de taille là où vous portez votre pantalon, sans serrer le mètre.',
  },
  {
    type: 'shoe',
    label: 'Chaussures',
    tip: "Posez le pied sur une feuille, marquez le talon et le plus long orteil, puis mesurez l'écart. Entre deux pointures, prenez la plus grande.",
  },
  {
    type: 'baby_clothing',
    label: 'Bébé',
    tip: "Fiez-vous d'abord à la taille : chaque bébé grandit à son rythme. Entre deux tailles, prenez la plus grande.",
  },
  {
    type: 'kids_clothing',
    label: 'Enfant',
    tip: "Fiez-vous d'abord à la taille, puis à l'âge. Entre deux tailles, prenez la plus grande.",
  },
  {
    type: 'kids_shoe',
    label: 'Chaussures enfant',
    tip: 'Mesurez les deux pieds et gardez le plus long. Laissez environ 1 cm pour grandir.',
  },
];

export const SIZE_CHART_NOTE = "Mesures indicatives : les tailles peuvent varier d'une marque à l'autre.";
