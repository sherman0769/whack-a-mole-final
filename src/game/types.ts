export type Difficulty = 'easy' | 'normal' | 'hard' | 'master';

export type MoleKind = 'mole' | 'gold' | 'bomb' | 'clock';

export type TauntExpression = 'taunt-smirk' | 'taunt-laugh' | 'taunt-eye-roll' | 'taunt-cute';

export type HitExpression = 'hit-stars' | 'hit-squash' | 'hit-cry' | 'hit-dizzy';

export type CharacterExpression = TauntExpression | HitExpression;

export interface HoleState {
  id: number;
  active: boolean;
  kind: MoleKind;
  bornAt: number;
  ttl: number;
  hit: boolean;
  expression?: CharacterExpression;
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
