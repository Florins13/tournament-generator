import type { GenericMatch } from './GenericMatch';

export interface Phase {
  id: number;
  matches: GenericMatch[];
  status: string;
}
