interface CapturedPiecesProps {
  whiteCaptured: string[];
  blackCaptured: string[];
}

const PIECE_LABELS: Record<string, string> = {
  p: "pawn",
  n: "knight",
  b: "bishop",
  r: "rook",
  q: "queen",
  k: "king"
};

function formatCaptured(pieces: string[]) {
  if (pieces.length === 0) {
    return "None";
  }
  return pieces.map((piece) => PIECE_LABELS[piece] ?? piece).join(", ");
}

export function CapturedPieces({ whiteCaptured, blackCaptured }: CapturedPiecesProps) {
  return (
    <section className="card" aria-label="Captured pieces">
      <h2>Captured</h2>
      <p>
        <strong>By White:</strong> {formatCaptured(whiteCaptured)}
      </p>
      <p>
        <strong>By Black:</strong> {formatCaptured(blackCaptured)}
      </p>
    </section>
  );
}
