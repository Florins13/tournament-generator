import type { Legume } from '../../models/Legume';

export type NewLegume = Omit<Legume, 'id'>;
export type LegumeErrors = Partial<Record<'name' | 'description', string>>;

/** The `form(model, field => { required(field.name, …) })` schema, as a pure function. */
export function validateLegume(legume: NewLegume): LegumeErrors {
  const errors: LegumeErrors = {};
  if (!legume.name.trim()) errors.name = 'Name is required';
  if (!legume.description.trim()) errors.description = 'Description is required';
  return errors;
}
