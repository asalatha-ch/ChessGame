import { useEffect, useMemo, useState } from "react";
import { CapturedPieces } from "./components/CapturedPieces";
import { ChessBoard } from "./components/ChessBoard";
import { GamePanel } from "./components/GamePanel";
import { MoveList } from "./components/MoveList";
import {
  applyMove,
  createNewGameState,
  deriveCapturedPieces,
  getBoardMap,
  getGameStatus,
  getLegalTargets,
  getMoveList,
  redoMove,
  restartGame,
  undoMove
} from "./domain/game";
import { loadGameState, saveGameState } from "./lib/storage";
import { SerializedGameState, Square } from "./types/chess";

function initState(): SerializedGameState {
  return loadGameState() ?? createNewGameState();
}

function App() {
  const [state, setState] = useState<SerializedGameState>(initState);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [legalTargets, setLegalTargets] = useState<Square[]>([]);

  const board = useMemo(() => getBoardMap(state), [state]);
  const status = useMemo(() => getGameStatus(state), [state]);
  const moves = useMemo(() => getMoveList(state), [state]);
  const captured = useMemo(() => deriveCapturedPieces(state), [state]);

  useEffect(() => {
    saveGameState(state);
  }, [state]);

  function clearSelection() {
    setSelectedSquare(null);
    setLegalTargets([]);
  }

  function onSquareClick(square: Square) {
    if (selectedSquare && legalTargets.includes(square)) {
      const result = applyMove(state, selectedSquare, square);
      if (result.moved) {
        setState(result.state);
      }
      clearSelection();
      return;
    }

    if (selectedSquare === square) {
      clearSelection();
      return;
    }

    const piece = board[square];
    if (!piece || piece.color !== status.turn) {
      clearSelection();
      return;
    }
    setSelectedSquare(square);
    setLegalTargets(getLegalTargets(state, square));
  }

  function onUndo() {
    const result = undoMove(state);
    if (result.moved) {
      setState(result.state);
    }
    clearSelection();
  }

  function onRedo() {
    const result = redoMove(state);
    if (result.moved) {
      setState(result.state);
    }
    clearSelection();
  }

  function onRestart() {
    setState(restartGame());
    clearSelection();
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <h1>Local Chess</h1>
        <p>Two-player chess with legal move validation, history, and local save.</p>
      </header>

      <section className="main-grid">
        <ChessBoard
          board={board}
          selectedSquare={selectedSquare}
          legalTargets={legalTargets}
          onSquareClick={onSquareClick}
        />
        <aside className="sidebar">
          <GamePanel
            status={status}
            canUndo={state.currentPly > 0}
            canRedo={state.currentPly < state.history.length}
            onUndo={onUndo}
            onRedo={onRedo}
            onRestart={onRestart}
          />
          <CapturedPieces whiteCaptured={captured.whiteCaptured} blackCaptured={captured.blackCaptured} />
          <MoveList moves={moves} />
        </aside>
      </section>
    </main>
  );
}

export default App;
