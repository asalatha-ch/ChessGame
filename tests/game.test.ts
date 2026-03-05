import { describe, expect, it } from "vitest";
import {
  applyMove,
  createNewGameState,
  getGameStatus,
  getMoveList,
  redoMove,
  undoMove
} from "../src/domain/game";
import { loadGameState, saveGameState } from "../src/lib/storage";

describe("game domain", () => {
  it("applies a legal move", () => {
    const initial = createNewGameState();
    const moved = applyMove(initial, "e2", "e4");
    expect(moved.moved).toBe(true);
    expect(moved.state.currentPly).toBe(1);
    expect(getMoveList(moved.state)[0]?.san).toBe("e4");
  });

  it("rejects an illegal move", () => {
    const initial = createNewGameState();
    const moved = applyMove(initial, "e2", "e5");
    expect(moved.moved).toBe(false);
    expect(moved.state.currentPly).toBe(0);
  });

  it("detects checkmate", () => {
    let state = createNewGameState();
    state = applyMove(state, "f2", "f3").state;
    state = applyMove(state, "e7", "e5").state;
    state = applyMove(state, "g2", "g4").state;
    state = applyMove(state, "d8", "h4").state;

    const status = getGameStatus(state);
    expect(status.isCheckmate).toBe(true);
    expect(status.outcome).toBe("black-win");
  });

  it("detects draw by repetition", () => {
    let state = createNewGameState();
    const sequence: Array<[Parameters<typeof applyMove>[1], Parameters<typeof applyMove>[2]]> = [
      ["g1", "f3"],
      ["g8", "f6"],
      ["f3", "g1"],
      ["f6", "g8"],
      ["g1", "f3"],
      ["g8", "f6"],
      ["f3", "g1"],
      ["f6", "g8"]
    ];

    for (const [from, to] of sequence) {
      state = applyMove(state, from, to).state;
    }
    const status = getGameStatus(state);
    expect(status.isDraw).toBe(true);
    expect(status.outcome).toBe("draw");
  });

  it("supports undo and redo", () => {
    let state = createNewGameState();
    state = applyMove(state, "e2", "e4").state;
    state = applyMove(state, "e7", "e5").state;

    const undone = undoMove(state).state;
    expect(undone.currentPly).toBe(1);
    const redone = redoMove(undone).state;
    expect(redone.currentPly).toBe(2);
  });

  it("clears redo when making a new move after undo", () => {
    let state = createNewGameState();
    state = applyMove(state, "e2", "e4").state;
    state = applyMove(state, "e7", "e5").state;
    state = undoMove(state).state;
    state = applyMove(state, "c7", "c5").state;
    expect(state.currentPly).toBe(2);
    expect(state.history).toHaveLength(2);
    expect(state.history[1].san).toBe("c5");
  });
});

describe("storage", () => {
  it("saves and restores state", () => {
    const state = applyMove(createNewGameState(), "e2", "e4").state;
    saveGameState(state);
    const restored = loadGameState();
    expect(restored).not.toBeNull();
    expect(restored?.currentPly).toBe(1);
  });

  it("returns null for corrupt payload", () => {
    window.localStorage.setItem("chess-webapp-state-v1", "{bad json");
    expect(loadGameState()).toBeNull();
  });
});
