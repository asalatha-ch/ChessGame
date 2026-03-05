import { MoveRecord } from "../types/chess";

interface MoveListProps {
  moves: MoveRecord[];
}

export function MoveList({ moves }: MoveListProps) {
  return (
    <section className="card" aria-label="Move list">
      <h2>Moves</h2>
      {moves.length === 0 ? (
        <p className="subtle">No moves yet.</p>
      ) : (
        <ol className="move-list">
          {moves.map((move, idx) => (
            <li key={`${move.from}-${move.to}-${idx}`}>
              <span className="move-number">{Math.floor(idx / 2) + 1}{idx % 2 === 0 ? "." : "..."}</span>
              <span>{move.san}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
