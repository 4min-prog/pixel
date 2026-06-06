const STORAGE_KEY = 'pixel-siege-leaderboard';
const MAX_ENTRIES = 20;

export interface LeaderboardEntry {
  name: string;
  score: number;
  wave: number;
  mode: string;
  date: string;
}

export function getLeaderboard(): LeaderboardEntry[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveScore(entry: LeaderboardEntry): void {
  const board = getLeaderboard();
  const existing = board.find(e => e.name === entry.name);
  if (existing) {
    if (entry.score > existing.score) {
      existing.score = entry.score;
      existing.wave = entry.wave;
      existing.mode = entry.mode;
      existing.date = entry.date;
    }
  } else {
    board.push(entry);
  }
  board.sort((a, b) => b.score - a.score);
  if (board.length > MAX_ENTRIES) board.length = MAX_ENTRIES;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(board));
}

export function clearLeaderboard(): void {
  localStorage.removeItem(STORAGE_KEY);
}
