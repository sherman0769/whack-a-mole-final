export type Difficulty = 'easy' | 'normal' | 'hard' | 'master';

export type MoleKind = 'mole' | 'gold' | 'bomb' | 'clock';

export interface HoleState {
  id: number;
  active: boolean;
  kind: MoleKind;
  bornAt: number;
  ttl: number;
  hit: boolean;
}

export interface DifficultyConfig {
  label: string;
  description: string;
  duration: number;
  holes: number;
  spawnEvery: number;
  visibleMs: number;
  maxActive: number;
  scoreMultiplier: number;
  bombChance: number;
  goldChance: number;
  clockChance: number;
}
