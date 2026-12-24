import { expect, it } from 'vite-plus/test';
import { LegumeType } from '../../models/Legume';
import { validateLegume } from './validateLegume';

it('requires a non-blank name and description', () => {
  const base = { price: 1, legumeType: LegumeType.LUPINS };

  expect(validateLegume({ ...base, name: ' ', description: '' })).toEqual({
    name: 'Name is required',
    description: 'Description is required',
  });
  expect(validateLegume({ ...base, name: 'Lupin', description: 'Yellow' })).toEqual({});
});
