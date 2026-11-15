import fs from "fs";
import path from "path";
import {
  DatabaseState,
  Team,
  RoundType,
  SystemState,
  ActivityFeedItem,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "store.json");

export function generateInitialTeam(id: string, name: string, accessCode: string, walletAddress: string): Team {
  return {
    id,
    name,
    accessCode,
    walletAddress,
    scores: {
      r1: 0,
      r2: 0,
      r3: 0,
      r4: 0,
      total: 0,
    },
    lastScoreTimestamp: Date.now(),
    round1: {
      gasPriceGwei: 20,
      vault1: {
        balance: 50,
        owner: "0x000000000000000000000000000000000000dEaD",
        isDrained: false,
      },
      vault2: {
        balance: 1000,
        withdrawalLimit: 100,
        isDrained: false,
      },
      vault3: {
        balance: 500,
        isDrained: false,
        storageHashRevealed: false,
      },
      vault4: {
        balance: 250,
        isUnlocked: false,
        isDrained: false,
      },
      vault5: {
        balance: 500,
        votes: 0,
        quorum: 3,
        hasStake: false,
        isDrained: false,
      },
      terminalLogs: [
        {
          id: "log_init",
          timestamp: Date.now(),
          message: `Connected to sandbox. Isolated environment ready for [${name}].`,
          type: "info",
        },
      ],
    },
    round2: {
      checkpoints: {
        c1: { solved: false, attempts: 0, maxAttempts: 3 },
        c2: { solved: false, attempts: 0, maxAttempts: 3 },
        c3: { solved: false, attempts: 0, maxAttempts: 3 },
        c4: { solved: false, attempts: 0, maxAttempts: 3 },
        c5: { solved: false, attempts: 0, maxAttempts: 3 },
      },
    },
    round3: {
      allocations: {
        pool_1: 0,
        pool_2: 0,
        pool_3: 0,
        pool_4: 0,
        pool_5: 0,
        pool_6: 0,
        pool_7: 0,
        pool_8: 0,
      },
      savedAt: null,
      graded: false,
      earnedPoints: 0,
    },
    round4: {
      puzzle1: {
        slots: [],
        submitted: false,
        score: 0,
        executionLogs: [],
      },
      puzzle2: {
        slots: [],
        submitted: false,
        score: 0,
        executionLogs: [],
      },
    },
  };
}

export function getDefaultDatabase(): DatabaseState {
  return {
    system: {
      currentRound: "LOBBY",
      isLocked: false,
      timer: {
        durationSeconds: 1200,
        startedAt: null,
        pausedRemaining: 1200,
        isRunning: false,
      },
      round3Settled: false,
      round4Puzzle1Settled: false,
      round4Puzzle2Settled: false,
      announcement: "Contest staging online. Waiting for round activation.",
    },
    teams: {},
    activityFeed: [
      {
        id: "act_init",
        timestamp: Date.now(),
        teamName: "System",
        action: "Contest platform deployed.",
        pointsAdded: 0,
        round: "LOBBY",
      },
    ],
  };
}

let inMemoryDb: DatabaseState | null = null;
let lastMtime: number = 0;

export function getDatabase(): DatabaseState {
  try {
    if (fs.existsSync(DB_FILE)) {
      const stats = fs.statSync(DB_FILE);
      if (!inMemoryDb || stats.mtimeMs > lastMtime) {
        const content = fs.readFileSync(DB_FILE, "utf-8");
        inMemoryDb = JSON.parse(content);
        lastMtime = stats.mtimeMs;
        return inMemoryDb!;
      }
      return inMemoryDb;
    }
  } catch (err) {
    console.error("Error reading database file, using default:", err);
  }

  if (inMemoryDb) return inMemoryDb;

  inMemoryDb = getDefaultDatabase();
  saveDatabase(inMemoryDb);
  return inMemoryDb;
}

export function saveDatabase(data: DatabaseState): void {
  inMemoryDb = data;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tempFile = `${DB_FILE}.tmp.${Date.now()}`;
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), "utf-8");
    fs.renameSync(tempFile, DB_FILE);
    try {
      lastMtime = fs.statSync(DB_FILE).mtimeMs;
    } catch (e) {
      lastMtime = Date.now();
    }
  } catch (err) {
    console.error("Failed to write database file:", err);
  }
}

export function resetDatabase(): DatabaseState {
  const fresh = getDefaultDatabase();
  saveDatabase(fresh);
  return fresh;
}

export function addActivity(item: Omit<ActivityFeedItem, "id" | "timestamp">) {
  const db = getDatabase();
  const fullItem: ActivityFeedItem = {
    ...item,
    id: `act_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    timestamp: Date.now(),
  };
  db.activityFeed.unshift(fullItem);
  if (db.activityFeed.length > 50) {
    db.activityFeed = db.activityFeed.slice(0, 50);
  }
  saveDatabase(db);
  return fullItem;
}

export function createOrGetTeamByName(rawName: string): Team {
  const db = getDatabase();
  const cleanName = rawName.trim();
  const normalized = cleanName.toLowerCase();

  // Check if team already exists by name
  for (const t of Object.values(db.teams)) {
    if (t.name.trim().toLowerCase() === normalized) {
      return t;
    }
  }

  // Create new team
  const id = `team_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const code = `TEAM-${Math.floor(1000 + Math.random() * 9000)}`;
  const randomHex = Array.from({ length: 40 }, () =>
    Math.floor(Math.random() * 16).toString(16)
  ).join("");
  const walletAddress = `0x${randomHex}`;

  const newTeam = generateInitialTeam(id, cleanName, code, walletAddress);
  db.teams[id] = newTeam;

  addActivity({
    teamName: cleanName,
    action: "Joined the contest arena",
    pointsAdded: 0,
    round: db.system.currentRound,
  });

  saveDatabase(db);
  return newTeam;
}

export function getTeamByCode(code: string): Team | null {
  const db = getDatabase();
  const clean = code.trim().toUpperCase();
  for (const t of Object.values(db.teams)) {
    if (t.accessCode.toUpperCase() === clean) {
      return t;
    }
  }
  return null;
}

export function recalculateTeamTotal(team: Team): void {
  team.scores.total = team.scores.r1 + team.scores.r2 + team.scores.r3 + team.scores.r4;
}
