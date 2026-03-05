import { BoardPiece, Square as SquareType } from "../types/chess";

interface SquareProps {
  square: SquareType;
  piece?: BoardPiece;
  dark: boolean;
  selected: boolean;
  legalTarget: boolean;
  onClick: (square: SquareType) => void;
}

const PIECE_SYMBOLS: Record<string, string> = {
  wp: "♙",
  wn: "♘",
  wb: "♗",
  wr: "♖",
  wq: "♕",
  wk: "♔",
  bp: "♟",
  bn: "♞",
  bb: "♝",
  br: "♜",
  bq: "♛",
  bk: "♚"
};

export function Square({ square, piece, dark, selected, legalTarget, onClick }: SquareProps) {
  const pieceKey = piece ? `${piece.color}${piece.type}` : null;
  const classes = [
    "board-square",
    dark ? "board-square-dark" : "board-square-light",
    selected ? "board-square-selected" : "",
    legalTarget ? "board-square-target" : ""
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type="button"
      className={classes}
      onClick={() => onClick(square)}
      aria-label={`Square ${square}`}
      data-square={square}
    >
      <span className="piece">{pieceKey ? PIECE_SYMBOLS[pieceKey] : ""}</span>
    </button>
  );
}
