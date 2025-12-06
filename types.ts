
export enum DifficultyLevel {
  Easy = 'Easy',
  Medium = 'Medium',
  Hard = 'Hard',
}

export enum GameMode {
  Classic = 'Classic',
  Timed = 'Timed',
}

export interface Country {
  code: string;
  name: string;
  difficulty: DifficultyLevel;
  capital: string;
  continent: string;
}

export type GameState =
  | { status: 'start' }
  | { status: 'playing'; mode: GameMode; difficulty: DifficultyLevel; continents: string[] }
  | { status: 'learning' }
  | { status: 'finished'; score: number; mode: GameMode };