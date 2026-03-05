import { SerializedGameState } from "../types/chess";
import { isValidSerializedState } from "../domain/game";

const STORAGE_KEY = "chess-webapp-state-v1";

export function saveGameState(state: SerializedGameState): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function loadGameState(): SerializedGameState | null {
  if (typeof window === "undefined") {
    return null;
  }
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!isValidSerializedState(parsed)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
