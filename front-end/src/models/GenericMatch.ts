export interface GenericMatch {
  id: number;
  matchNumber: number;
  playerOne: string | null | undefined;
  playerTwo: string | null | undefined;
  /** `null` while no score was entered (an empty number input). */
  resultOne: number | null;
  resultTwo: number | null;
  complete: boolean;
}
