
export interface Player {
  id: number;
  name: string;
  kills: number;
  matches: number;
  photo: string | null;
}

export interface Match {
  id: string;
  opponent: string;
  date: string;
  time: string;
  format: string;
}

export interface CombatLog {
  id: string;
  date: string;
  opponent: string;
  result: 'VICTORY' | 'DEFEAT' | 'DRAW';
  score: string;
}

export type View = 'DASHBOARD' | 'COMBAT_LOGS' | 'UPCOMING' | 'SETTINGS';

export interface AppState {
  clanName: string;
  players: Player[];
  matches: Match[];
  logs: CombatLog[];
}
