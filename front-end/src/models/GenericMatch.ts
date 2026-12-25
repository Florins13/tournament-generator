export interface GenericMatch {
  id: number;
  matchNumber: number;
  playerOne: string | null | undefined;
  playerTwo: string | null | undefined;
  resultOne: number | null;
  resultTwo: number | null;
  complete: boolean;
}
