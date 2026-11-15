const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "..", "data");
const DB_FILE = path.join(DATA_DIR, "store.json");

const defaultDatabase = {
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

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

fs.writeFileSync(DB_FILE, JSON.stringify(defaultDatabase, null, 2), "utf-8");
console.log("Database initialized cleanly in " + DB_FILE);
