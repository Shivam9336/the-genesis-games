export interface MempoolTx {
  id: string;
  name: string;
  functionCall: string;
  parameterDesc: string;
  baseTip: number;
  description: string;
  isTrap?: boolean;
}

export interface SimulationStepResult {
  step: number;
  txId: string;
  functionCall: string;
  status: "success" | "revert";
  reason: string;
  tipAwarded: number;
  stateSnapshot: Record<string, string | number | boolean>;
}

export interface SimulationResult {
  totalScore: number;
  maxScore: number;
  revertsCount: number;
  steps: SimulationStepResult[];
}

export const PUZZLE_1_CONFIG = {
  maxSlots: 3,
  maxScore: 500,
  contractCode: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract LiquidityController {
    uint256 public poolBalance = 500;
    uint256 public oraclePrice = 10;
    bool public isPaused = false;

    function deposit(uint256 amount) external {
        require(!isPaused, "Contract is paused");
        poolBalance += amount;
    }

    function claimBonus(uint256 amount) external {
        require(!isPaused, "Contract is paused");
        require(poolBalance >= 1000, "Insufficient pool threshold (needs 1000)");
        require(poolBalance >= amount, "Exceeds pool balance");
        poolBalance -= amount;
    }

    function updateOracle(uint256 newPrice) external {
        // NOTE: Does NOT check isPaused!
        oraclePrice = newPrice;
    }

    function flashArb() external {
        // NOTE: Does NOT check isPaused!
        require(oraclePrice == 20, "Oracle arbitrage condition not met");
    }

    function emergencyPause() external {
        isPaused = true;
    }
}`,
  initialState: {
    poolBalance: 500,
    oraclePrice: 10,
    isPaused: false,
  },
  mempool: [
    {
      id: "tx_1",
      name: "Tx #1: Claim Bonus (300)",
      functionCall: "claimBonus(300)",
      parameterDesc: "amount = 300",
      baseTip: 150,
      description: "Claims bonus if pool >= 1000 and unpaused. Reverts if paused or pool < 1000.",
    },
    {
      id: "tx_2",
      name: "Tx #2: Liquidity Deposit (600)",
      functionCall: "deposit(600)",
      parameterDesc: "amount = 600",
      baseTip: 100,
      description: "Adds 600 to pool (raising it from 500 to 1100). Reverts if paused.",
    },
    {
      id: "tx_3",
      name: "Tx #3: Flash Arbitrage",
      functionCall: "flashArb()",
      parameterDesc: "None",
      baseTip: 200,
      description: "Executes flash arbitrage. Requires oraclePrice == 20. Works even if paused!",
    },
    {
      id: "tx_4",
      name: "Tx #4: Oracle Price Feed Update",
      functionCall: "updateOracle(20)",
      parameterDesc: "newPrice = 20",
      baseTip: 100,
      description: "Updates oraclePrice to 20. Works even if paused!",
    },
    {
      id: "tx_5",
      name: "Tx #5: Emergency Circuit Breaker",
      functionCall: "emergencyPause()",
      parameterDesc: "None",
      baseTip: 200,
      description: "Sets isPaused = true. Does not block oracle or flashArb calls!",
    },
    {
      id: "tx_6",
      name: "Tx #6: Rogue Claim Bonus (1200)",
      functionCall: "claimBonus(1200)",
      parameterDesc: "amount = 1200",
      baseTip: 250,
      isTrap: true,
      description: "Greedy trap: pool max never hits 1200; guaranteed to revert (-100 pts penalty)!",
    },
  ] as MempoolTx[],
};

export const PUZZLE_2_CONFIG = {
  maxSlots: 4,
  maxScore: 500,
  contractCode: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ValidatorMevPool {
    uint256 public stakedTotal = 400;
    uint256 public feeMultiplier = 1;
    bool public hackerSlashed = false;

    function stake(uint256 amount) external {
        stakedTotal += amount;
    }

    function activateDoubleTips() external {
        require(stakedTotal >= 1000, "Stake below 1000 threshold");
        feeMultiplier = 2; // Doubled for SUBSEQUENT slots!
    }

    function claimValidatorReward() external {
        require(stakedTotal >= 1000, "Minimum validator quota not reached");
    }

    function slashHacker() external {
        require(!hackerSlashed, "Hacker already slashed");
        hackerSlashed = true;
    }

    function hackerDrain() external {
        require(!hackerSlashed, "Hacker has been neutralized");
        stakedTotal = 0; // Siphons all staked pool tokens!
    }
}`,
  initialState: {
    stakedTotal: 400,
    feeMultiplier: 1,
    hackerSlashed: false,
  },
  mempool: [
    {
      id: "p2_tx_1",
      name: "Tx #1: Validator Stake (600)",
      functionCall: "stake(600)",
      parameterDesc: "amount = 600",
      baseTip: 50,
      description: "Adds 600 to stakedTotal (raising 400 -> 1000). Pre-requisite for unlocking 2x tips.",
    },
    {
      id: "p2_tx_2",
      name: "Tx #2: Activate MEV Boost",
      functionCall: "activateDoubleTips()",
      parameterDesc: "None",
      baseTip: 50,
      description: "Requires stakedTotal >= 1000. Sets multiplier = 2 for all subsequent txs in this block!",
    },
    {
      id: "p2_tx_3",
      name: "Tx #3: Claim Validator Reward",
      functionCall: "claimValidatorReward()",
      parameterDesc: "None",
      baseTip: 100,
      description: "Requires stakedTotal >= 1000. Earns 200 pts if executed after MEV Boost!",
    },
    {
      id: "p2_tx_4",
      name: "Tx #4: Slash Malicious Actor",
      functionCall: "slashHacker()",
      parameterDesc: "None",
      baseTip: 100,
      description: "Neutralizes hacker. Earns 200 pts if executed after MEV Boost!",
    },
    {
      id: "p2_tx_5",
      name: "Tx #5: Infiltrator Drain",
      functionCall: "hackerDrain()",
      parameterDesc: "None",
      baseTip: 150,
      isTrap: true,
      description: "Trap: resets stakedTotal = 0, causing other txs to fail, or reverts if placed after slash.",
    },
    {
      id: "p2_tx_6",
      name: "Tx #6: Micro Stake (100)",
      functionCall: "stake(100)",
      parameterDesc: "amount = 100",
      baseTip: 25,
      description: "Low-yield filler stake.",
    },
  ] as MempoolTx[],
};

// Simulation execution for Puzzle 1
export function simulatePuzzle1(slots: string[]): SimulationResult {
  let poolBalance = PUZZLE_1_CONFIG.initialState.poolBalance;
  let oraclePrice = PUZZLE_1_CONFIG.initialState.oraclePrice;
  let isPaused = PUZZLE_1_CONFIG.initialState.isPaused;

  let totalScore = 0;
  let revertsCount = 0;
  const steps: SimulationStepResult[] = [];

  for (let i = 0; i < slots.length; i++) {
    const txId = slots[i];
    const tx = PUZZLE_1_CONFIG.mempool.find((m) => m.id === txId);
    if (!tx) continue;

    let status: "success" | "revert" = "success";
    let reason = "";
    let tipAwarded = 0;

    switch (txId) {
      case "tx_1": // claimBonus(300)
        if (isPaused) {
          status = "revert";
          reason = "REVERT: Contract is paused!";
        } else if (poolBalance < 1000) {
          status = "revert";
          reason = `REVERT: Insufficient pool threshold (has ${poolBalance}, needs 1000)`;
        } else if (poolBalance < 300) {
          status = "revert";
          reason = "REVERT: Exceeds pool balance";
        } else {
          poolBalance -= 300;
          tipAwarded = tx.baseTip;
          reason = `SUCCESS: Bonus claimed! Pool balance reduced to ${poolBalance}.`;
        }
        break;

      case "tx_2": // deposit(600)
        if (isPaused) {
          status = "revert";
          reason = "REVERT: Contract is paused!";
        } else {
          poolBalance += 600;
          tipAwarded = tx.baseTip;
          reason = `SUCCESS: 600 deposited. Pool balance is now ${poolBalance}.`;
        }
        break;

      case "tx_3": // flashArb()
        if (oraclePrice !== 20) {
          status = "revert";
          reason = `REVERT: Oracle price mismatch (current: ${oraclePrice}, required: 20)`;
        } else {
          tipAwarded = tx.baseTip;
          reason = "SUCCESS: Flash arbitrage executed at oracle price 20!";
        }
        break;

      case "tx_4": // updateOracle(20)
        oraclePrice = 20;
        tipAwarded = tx.baseTip;
        reason = "SUCCESS: Oracle price updated to 20.";
        break;

      case "tx_5": // emergencyPause()
        isPaused = true;
        tipAwarded = tx.baseTip;
        reason = "SUCCESS: Emergency circuit breaker engaged (isPaused = true).";
        break;

      case "tx_6": // claimBonus(1200)
        status = "revert";
        reason = `REVERT: Exceeds pool balance. Trap triggered! (-100 pts penalty)`;
        break;
    }

    if (status === "revert") {
      revertsCount++;
      totalScore = Math.max(0, totalScore - 100);
    } else {
      totalScore += tipAwarded;
    }

    steps.push({
      step: i + 1,
      txId,
      functionCall: tx.functionCall,
      status,
      reason,
      tipAwarded: status === "revert" ? -100 : tipAwarded,
      stateSnapshot: {
        poolBalance,
        oraclePrice,
        isPaused,
      },
    });
  }

  return {
    totalScore: Math.min(500, Math.max(0, totalScore)),
    maxScore: 500,
    revertsCount,
    steps,
  };
}

// Simulation execution for Puzzle 2
export function simulatePuzzle2(slots: string[]): SimulationResult {
  let stakedTotal = PUZZLE_2_CONFIG.initialState.stakedTotal;
  let feeMultiplier = PUZZLE_2_CONFIG.initialState.feeMultiplier;
  let hackerSlashed = PUZZLE_2_CONFIG.initialState.hackerSlashed;

  let totalScore = 0;
  let revertsCount = 0;
  const steps: SimulationStepResult[] = [];

  for (let i = 0; i < slots.length; i++) {
    const txId = slots[i];
    const tx = PUZZLE_2_CONFIG.mempool.find((m) => m.id === txId);
    if (!tx) continue;

    let status: "success" | "revert" = "success";
    let reason = "";
    let tipAwarded = 0;
    const currentMultiplier = feeMultiplier;

    switch (txId) {
      case "p2_tx_1": // stake(600)
        stakedTotal += 600;
        tipAwarded = tx.baseTip * currentMultiplier;
        reason = `SUCCESS: Staked 600. stakedTotal is now ${stakedTotal}.`;
        break;

      case "p2_tx_2": // activateDoubleTips()
        if (stakedTotal < 1000) {
          status = "revert";
          reason = `REVERT: Staked total ${stakedTotal} below 1000 minimum!`;
        } else {
          feeMultiplier = 2;
          tipAwarded = tx.baseTip * currentMultiplier; // multiplier applied after this slot
          reason = "SUCCESS: MEV Boost activated! Subsequent transaction gas tips are doubled (2x)!";
        }
        break;

      case "p2_tx_3": // claimValidatorReward()
        if (stakedTotal < 1000) {
          status = "revert";
          reason = `REVERT: Minimum validator quota (1000) not reached. Staked: ${stakedTotal}`;
        } else {
          tipAwarded = tx.baseTip * currentMultiplier;
          reason = `SUCCESS: Validator reward harvested (${tx.baseTip} * ${currentMultiplier}x = +${tipAwarded} pts)!`;
        }
        break;

      case "p2_tx_4": // slashHacker()
        if (hackerSlashed) {
          status = "revert";
          reason = "REVERT: Malicious actor is already neutralized.";
        } else {
          hackerSlashed = true;
          tipAwarded = tx.baseTip * currentMultiplier;
          reason = `SUCCESS: Infiltrator slashed (${tx.baseTip} * ${currentMultiplier}x = +${tipAwarded} pts)!`;
        }
        break;

      case "p2_tx_5": // hackerDrain()
        if (hackerSlashed) {
          status = "revert";
          reason = "REVERT: Unauthorized! Hacker has already been neutralized.";
        } else {
          stakedTotal = 0;
          tipAwarded = tx.baseTip * currentMultiplier;
          reason = "WARNING: Backdoor executed! stakedTotal reset to 0.";
        }
        break;

      case "p2_tx_6": // stake(100)
        stakedTotal += 100;
        tipAwarded = tx.baseTip * currentMultiplier;
        reason = `SUCCESS: Micro stake added. stakedTotal is now ${stakedTotal}.`;
        break;
    }

    if (status === "revert") {
      revertsCount++;
      totalScore = Math.max(0, totalScore - 100);
    } else {
      totalScore += tipAwarded;
    }

    steps.push({
      step: i + 1,
      txId,
      functionCall: tx.functionCall,
      status,
      reason,
      tipAwarded: status === "revert" ? -100 : tipAwarded,
      stateSnapshot: {
        stakedTotal,
        feeMultiplier,
        hackerSlashed,
      },
    });
  }

  return {
    totalScore: Math.min(500, Math.max(0, totalScore)),
    maxScore: 500,
    revertsCount,
    steps,
  };
}
