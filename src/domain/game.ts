import { Chess, Move, Square as ChessSquare } from "chess.js";
import {
  BoardMap,
  GameStatus,
  MoveRecord,
  MoveResult,
  PieceChar,
  PromotionPiece,
  SerializedGameState,
  Square
} from "../types/chess";

export const INITIAL_STATE: SerializedGameState = {
  version: 1,
  history: [],
  currentPly: 0
};

function cloneState(state: SerializedGameState): SerializedGameState {
  return {
    version: 1,
    history: state.history.map((move) => ({ ...move })),
    currentPly: state.currentPly
  };
}

function normalizeState(state: SerializedGameState): SerializedGameState {
  const currentPly = Math.max(0, Math.min(state.currentPly, state.history.length));
  return {
    version: 1,
    history: state.history.map((move) => ({ ...move })),
    currentPly
  };
}

function toMoveRecord(move: Move): MoveRecord {
  return {
    from: move.from as Square,
    to: move.to as Square,
    san: move.san,
    piece: move.piece as PieceChar,
    color: move.color,
    captured: move.captured as PieceChar | undefined,
    promotion: move.promotion as PromotionPiece | undefined,
    fenAfter: move.after
  };
}

function getChessAtCurrentPly(state: SerializedGameState): Chess {
  const normalized = normalizeState(state);
  const chess = new Chess();
  for (let i = 0; i < normalized.currentPly; i += 1) {
    const move = normalized.history[i];
    chess.move({
      from: move.from,
      to: move.to,
      promotion: move.promotion
    });
  }
  return chess;
}

export function createNewGameState(): SerializedGameState {
  return cloneState(INITIAL_STATE);
}

export function restartGame(): SerializedGameState {
  return createNewGameState();
}

export function applyMove(
  state: SerializedGameState,
  from: Square,
  to: Square,
  promotion: PromotionPiece = "q"
): MoveResult {
  const normalized = normalizeState(state);
  const chess = getChessAtCurrentPly(normalized);
  let moved: Move | null = null;
  try {
    moved = chess.move({ from, to, promotion });
  } catch {
    moved = null;
  }

  if (!moved) {
    return {
      state: cloneState(normalized),
      moved: false,
      error: "Illegal move"
    };
  }

  const updatedHistory = normalized.history.slice(0, normalized.currentPly);
  updatedHistory.push(toMoveRecord(moved));

  return {
    moved: true,
    state: {
      version: 1,
      history: updatedHistory,
      currentPly: updatedHistory.length
    }
  };
}

export function undoMove(state: SerializedGameState): MoveResult {
  const normalized = normalizeState(state);
  if (normalized.currentPly === 0) {
    return {
      state: cloneState(normalized),
      moved: false,
      error: "No move to undo"
    };
  }
  return {
    moved: true,
    state: {
      ...cloneState(normalized),
      currentPly: normalized.currentPly - 1
    }
  };
}

export function redoMove(state: SerializedGameState): MoveResult {
  const normalized = normalizeState(state);
  if (normalized.currentPly >= normalized.history.length) {
    return {
      state: cloneState(normalized),
      moved: false,
      error: "No move to redo"
    };
  }
  return {
    moved: true,
    state: {
      ...cloneState(normalized),
      currentPly: normalized.currentPly + 1
    }
  };
}

export function getBoardMap(state: SerializedGameState): BoardMap {
  const chess = getChessAtCurrentPly(state);
  const board = chess.board();
  const map: BoardMap = {};

  for (let rank = 0; rank < board.length; rank += 1) {
    const row = board[rank];
    for (let file = 0; file < row.length; file += 1) {
      const piece = row[file];
      if (!piece) {
        continue;
      }
      const square = `${String.fromCharCode(97 + file)}${8 - rank}` as Square;
      map[square] = {
        type: piece.type as PieceChar,
        color: piece.color
      };
    }
  }
  return map;
}

export function getLegalTargets(state: SerializedGameState, from: Square): Square[] {
  const chess = getChessAtCurrentPly(state);
  const verboseMoves = chess.moves({
    square: from as ChessSquare,
    verbose: true
  });
  return verboseMoves.map((move) => move.to as Square);
}

export function deriveCapturedPieces(state: SerializedGameState): {
  whiteCaptured: string[];
  blackCaptured: string[];
} {
  const normalized = normalizeState(state);
  const whiteCaptured: string[] = [];
  const blackCaptured: string[] = [];
  for (let i = 0; i < normalized.currentPly; i += 1) {
    const move = normalized.history[i];
    if (!move.captured) {
      continue;
    }
    if (move.color === "w") {
      whiteCaptured.push(move.captured);
    } else {
      blackCaptured.push(move.captured);
    }
  }
  return { whiteCaptured, blackCaptured };
}

function getDrawReason(chess: Chess): GameStatus["drawReason"] {
  if (chess.isStalemate()) {
    return "stalemate";
  }
  if (chess.isThreefoldRepetition()) {
    return "threefold";
  }
  if (chess.isInsufficientMaterial()) {
    return "insufficient";
  }
  if (chess.isDrawByFiftyMoves()) {
    return "fifty-move";
  }
  if (chess.isDraw()) {
    return "other";
  }
  return null;
}

export function getGameStatus(state: SerializedGameState): GameStatus {
  const chess = getChessAtCurrentPly(state);
  const turn = chess.turn();
  const inCheck = chess.inCheck();
  const isCheckmate = chess.isCheckmate();
  const isStalemate = chess.isStalemate();
  const isDraw = chess.isDraw();
  const drawReason = getDrawReason(chess);

  if (isCheckmate) {
    const winner = turn === "w" ? "black" : "white";
    return {
      turn,
      inCheck,
      isCheckmate,
      isStalemate,
      isDraw,
      drawReason: null,
      outcome: winner === "white" ? "white-win" : "black-win",
      label: `Checkmate - ${winner} wins`
    };
  }
  if (isDraw) {
    return {
      turn,
      inCheck,
      isCheckmate,
      isStalemate,
      isDraw,
      drawReason,
      outcome: "draw",
      label: drawReason === "stalemate" ? "Draw - stalemate" : "Draw"
    };
  }

  return {
    turn,
    inCheck,
    isCheckmate,
    isStalemate,
    isDraw,
    drawReason: null,
    outcome: "ongoing",
    label: inCheck ? `${turn === "w" ? "White" : "Black"} to move (check)` : `${turn === "w" ? "White" : "Black"} to move`
  };
}

export function getMoveList(state: SerializedGameState): MoveRecord[] {
  const normalized = normalizeState(state);
  return normalized.history.slice(0, normalized.currentPly);
}

export function isValidSerializedState(value: unknown): value is SerializedGameState {
  if (!value || typeof value !== "object") {
    return false;
  }
  const candidate = value as SerializedGameState;
  if (candidate.version !== 1) {
    return false;
  }
  if (!Array.isArray(candidate.history) || typeof candidate.currentPly !== "number") {
    return false;
  }
  try {
    getChessAtCurrentPly(candidate);
    return true;
  } catch {
    return false;
  }
}
