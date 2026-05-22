const KEY = 'lis-meet-whack-a-mole-high-score';

export function readHighScore(): number {
  try {
    const raw = localStorage.getItem(KEY);
    const value = raw ? Number(raw) : 0;
    return Number.isFinite(value) ? value : 0;
  } catch {
    return 0;
  }
}

export function writeHighScore(score: number) {
  const current = readHighScore();
  if (score <= current) return;

  try {
    localStorage.setItem(KEY, String(score));
  } catch {
    // High score persistence is a progressive enhancement; gameplay should continue if storage is blocked.
  }
}
