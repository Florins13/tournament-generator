/*
 * Angular used `enum LegumesType`. The React tsconfig has `erasableSyntaxOnly`, which forbids
 * `enum` (it generates runtime code). An `as const` object + derived union type is equivalent.
 */
export const LegumeType = {
  PEANUTS: 'PEANUTS',
  CHICKPEAS: 'CHICKPEAS',
  LENTILS: 'LENTILS',
  LUPINS: 'LUPINS',
} as const;

export type LegumeType = (typeof LegumeType)[keyof typeof LegumeType];

export interface Legume {
  id: number | null;
  name: string;
  description: string;
  price: number;
  legumeType: LegumeType;
}
