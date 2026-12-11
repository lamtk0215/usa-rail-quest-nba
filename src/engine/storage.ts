import { GameState, GameHistoryEntry } from '../types/game';

const CURRENT_GAME_KEY = 'usa_rail_quest_nba_current_game_v1';
const HISTORY_KEY = 'usa_rail_quest_nba_history_v1';

export function saveCurrentGame(state: GameState | null): void {
  try {
    if (!state) {
      localStorage.removeItem(CURRENT_GAME_KEY);
    } else {
      localStorage.setItem(CURRENT_GAME_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function loadCurrentGame(): GameState | null {
  try {
    const raw = localStorage.getItem(CURRENT_GAME_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as GameState;
  } catch {
    return null;
  }
}

export function loadGameHistory(): GameHistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as GameHistoryEntry[];
  } catch {
    return [];
  }
}

export function saveGameToHistory(entry: GameHistoryEntry): GameHistoryEntry[] {
  const existing = loadGameHistory();
  if (existing.some((e) => e.id === entry.id)) return existing;
  const updated = [entry, ...existing].slice(0, 20);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
  return updated;
}

export function clearGameHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Ignore
  }
}
