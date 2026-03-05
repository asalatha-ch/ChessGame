import { BoardMap, Square as SquareType } from "../types/chess";
import { Square } from "./Square";

interface ChessBoardProps {
  board: BoardMap;
  selectedSquare: SquareType | null;
  legalTargets: SquareType[];
  onSquareClick: (square: SquareType) => void;
}

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;
const RANKS = ["8", "7", "6", "5", "4", "3", "2", "1"] as const;

export function ChessBoard({ board, selectedSquare, legalTargets, onSquareClick }: ChessBoardProps) {
  return (
    <section className="board-wrapper" aria-label="Chess board">
      <div className="board-grid">
        {RANKS.map((rank, rankIndex) =>
          FILES.map((file, fileIndex) => {
            const square = `${file}${rank}` as SquareType;
            const dark = (rankIndex + fileIndex) % 2 === 1;
            return (
              <Square
                key={square}
                square={square}
                piece={board[square]}
                dark={dark}
                selected={selectedSquare === square}
                legalTarget={legalTargets.includes(square)}
                onClick={onSquareClick}
              />
            );
          })
        )}
      </div>
    </section>
  );
}
