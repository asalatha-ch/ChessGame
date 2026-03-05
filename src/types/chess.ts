export type FileChar = "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h";
export type RankChar = "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8";
export type Square = `${FileChar}${RankChar}`;

export type PromotionPiece = "q" | "r" | "b" | "n";
export type PieceChar = "p" | "n" | "b" | "r" | "q" | "k";
export type PieceColor = "w" | "b";

export interface MoveRecord {
  from: Square;
  to: Square;
  san: string;
  piece: PieceChar;
  color: PieceColor;
  captured?: PieceChar;
  promotion?: PromotionPiece;
  fenAfter: string;
}

export interface GameStatus {
  turn: PieceColor;
  inCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  isDraw: boolean;
  drawReason: "stalemate" | "threefold" | "insufficient" | "fifty-move" | "other" | null;
  outcome: "ongoing" | "white-win" | "black-win" | "draw";
  label: string;
}

export interface SerializedGameState {
  version: 1;
  history: MoveRecord[];
  currentPly: number;
}

export interface MoveResult {
  state: SerializedGameState;
  moved: boolean;
  error?: string;
}

export interface BoardPiece {
  type: PieceChar;
  color: PieceColor;
}

export type BoardMap = Partial<Record<Square, BoardPiece>>;
