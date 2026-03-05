import { GameStatus } from "../types/chess";

interface GamePanelProps {
  status: GameStatus;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onRestart: () => void;
}

export function GamePanel({ status, canUndo, canRedo, onUndo, onRedo, onRestart }: GamePanelProps) {
  return (
    <section className="panel card" aria-label="Game controls">
      <h2>Game</h2>
      <p className="status-line">{status.label}</p>
      <div className="button-row">
        <button type="button" onClick={onUndo} disabled={!canUndo}>
          Undo
        </button>
        <button type="button" onClick={onRedo} disabled={!canRedo}>
          Redo
        </button>
        <button type="button" onClick={onRestart}>
          Restart
        </button>
      </div>
    </section>
  );
}
