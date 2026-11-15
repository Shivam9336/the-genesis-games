export type RoundType =
  | "LOBBY"
  | "ROUND_1"
  | "ROUND_2"
  | "ROUND_3"
  | "ROUND_4_PUZZLE_1"
  | "ROUND_4_PUZZLE_2"
  | "FINISHED";

export interface SystemTimer {
  durationSeconds: number;
  startedAt: number | null; // Date.now() timestamp
  pausedRemaining: number | null; // seconds remaining when paused
  isRunning: boolean;
}

export interface SystemState {
  currentRound: RoundType;
  isLocked: boolean;
  timer: SystemTimer;
  round3Settled: boolean;
  round4Puzzle1Settled: boolean;
  round4Puzzle2Settled: boolean;
  announcement?: string;
}

export interface Round1Vault1State {
  balance: number; // in ETH (e.g. 50)
  owner: string;
  isDrained: boolean;
}

export interface Round1Vault2State {
  balance: number; // in Tokens (e.g. 1000)
  withdrawalLimit: number; // starts at 100
  isDrained: boolean;
}

export interface Round1Vault3State {
  balance: number; // in ETH (e.g. 500)
  isDrained: boolean;
  storageHashRevealed: boolean;
}

export interface Round1Vault4State {
  balance: number; // in ETH (e.g. 250)
  isUnlocked: boolean;
  isDrained: boolean;
}

export interface Round1Vault5State {
  balance: number; // in ETH (e.g. 500)
  votes: number;
  quorum: number;
  hasStake: boolean;
  isDrained: boolean;
}

export interface Round1TeamState {
  gasPriceGwei: number; // default 20
  vault1: Round1Vault1State;
  vault2: Round1Vault2State;
  vault3: Round1Vault3State;
  vault4: Round1Vault4State;
  vault5: Round1Vault5State;
  terminalLogs: Array<{ id: string; timestamp: number; message: string; type: "info" | "success" | "error" }>;
}

export interface Round2CheckpointState {
  solved: boolean;
  attempts: number;
  maxAttempts: number;
  solvedAt?: number;
}

export interface Round2TeamState {
  checkpoints: {
    c1: Round2CheckpointState;
    c2: Round2CheckpointState;
    c3: Round2CheckpointState;
    c4: Round2CheckpointState;
    c5: Round2CheckpointState;
  };
}

export interface Round3TeamState {
  // Pool allocations: poolId -> chips allocated (0 to 250, sum <= 500 across 4 pools: 2 safe, 2 unsafe)
  allocations: Record<string, number>;
  savedAt: number | null;
  graded: boolean;
  earnedPoints: number;
}

export interface Round4Puzzle1Submission {
  slots: string[]; // array of tx IDs (e.g. ["tx_4", "tx_3", "tx_5"])
  submitted: boolean;
  score: number;
  executionLogs: Array<{ step: number; txId: string; description: string; tipAwarded: number; status: "success" | "revert" }>;
}

export interface Round4Puzzle2Submission {
  slots: string[]; // array of 4 tx IDs
  submitted: boolean;
  score: number;
  executionLogs: Array<{ step: number; txId: string; description: string; tipAwarded: number; status: "success" | "revert" }>;
}

export interface Round4TeamState {
  puzzle1: Round4Puzzle1Submission;
  puzzle2: Round4Puzzle2Submission;
}

export interface TeamScores {
  r1: number; // Max 1000
  r2: number; // Max 1000
  r3: number; // Max 1000
  r4: number; // Max 1000 (p1: 500, p2: 500)
  total: number; // Max 4000
}

export interface Team {
  id: string;
  name: string;
  accessCode: string;
  walletAddress: string;
  scores: TeamScores;
  lastScoreTimestamp: number;
  round1: Round1TeamState;
  round2: Round2TeamState;
  round3: Round3TeamState;
  round4: Round4TeamState;
}

export interface ActivityFeedItem {
  id: string;
  timestamp: number;
  teamName: string;
  action: string;
  pointsAdded: number;
  round: string;
}

export interface DatabaseState {
  system: SystemState;
  teams: Record<string, Team>;
  activityFeed: ActivityFeedItem[];
}
