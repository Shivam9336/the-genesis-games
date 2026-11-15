export interface CasinoPool {
  id: string;
  name: string;
  subtitle: string;
  advertisedApy: string;
  multiplier: number; // 2.0x
  isSafe: boolean;
  trapType?: string;
  trapExplanation?: string;
  code: string;
  stateVars: Record<string, string>;
}

export const CASINO_POOLS: CasinoPool[] = [
  {
    id: "pool_1",
    name: "Pool #1: Timelocked Staking Escrow",
    subtitle: "Standard ERC-4626 style vault with guaranteed principal return",
    advertisedApy: "2.0x Yield",
    multiplier: 2.0,
    isSafe: true,
    code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract TimelockEscrow {
    mapping(address => uint256) public userBalances;
    uint256 public constant MIN_LOCK = 1 hours;
    
    function stake(uint256 amount) external {
        require(amount > 0, "Zero stake");
        userBalances[msg.sender] += amount;
    }
    
    function withdraw(uint256 amount) external {
        require(userBalances[msg.sender] >= amount, "Insufficient");
        userBalances[msg.sender] -= amount;
        // Transferred 1:1 back to msg.sender
    }
}`,
    stateVars: {
      "Total Staked": "48,250 CHIPS",
      "Lock Period": "None (Instant)",
      "Audit Status": "Verified Clean",
      "Owner Privileges": "None (Renounced)",
    },
  },
  {
    id: "pool_2",
    name: "Pool #2: Proportional Dividend Vault",
    subtitle: "Mathematical distribution model allocating 100% of yield to stakers",
    advertisedApy: "2.0x Yield",
    multiplier: 2.0,
    isSafe: true,
    code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract DividendVault {
    mapping(address => uint256) public shares;
    uint256 public totalShares;
    
    function deposit(uint256 amount) external {
        require(amount > 0, "Invalid amount");
        shares[msg.sender] += amount;
        totalShares += amount;
    }
    
    function claimShare(uint256 amount) external {
        require(shares[msg.sender] >= amount, "Over claim");
        shares[msg.sender] -= amount;
        totalShares -= amount;
    }
}`,
    stateVars: {
      "Total Shares": "120,000 SHARES",
      "Yield Multiplier": "2.0x Linear",
      "Math Safety": "OpenZeppelin SafeMath",
      "Contract Type": "Immutable Standard",
    },
  },
  {
    id: "pool_3",
    name: "Pool #3: Linear Reward Distributor",
    subtitle: "Transparent continuous emission pool without admin pause keys",
    advertisedApy: "2.0x Yield",
    multiplier: 2.0,
    isSafe: true,
    code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract RewardDistributor {
    mapping(address => uint256) public stakes;
    
    function depositStake(uint256 chips) external {
        require(chips > 0, "No chips");
        stakes[msg.sender] += chips;
    }
    
    function redeemStake() external returns (uint256 payout) {
        uint256 principal = stakes[msg.sender];
        require(principal > 0, "Zero balance");
        stakes[msg.sender] = 0;
        payout = principal * 2; // 2.0x point payout
        return payout;
    }
}`,
    stateVars: {
      "Active Stakers": "142 Wallets",
      "Backdoor Check": "Passed (No hidden functions)",
      "Fee Rate": "0%",
      "Payout Mechanism": "Instant on redeem",
    },
  },
  {
    id: "pool_4",
    name: "Pool #4: Decentralized Liquidity Pool",
    subtitle: "Pure AMM LP accounting with symmetric entry and exit paths",
    advertisedApy: "2.0x Yield",
    multiplier: 2.0,
    isSafe: true,
    code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract SimpleLiquidityPool {
    mapping(address => uint256) public lpBalances;
    
    function addLiquidity(uint256 amount) external {
        require(amount <= 125, "Pool limit respected");
        lpBalances[msg.sender] += amount;
    }
    
    function removeLiquidity() external returns (uint256) {
        uint256 bal = lpBalances[msg.sender];
        require(bal > 0, "No liquidity");
        lpBalances[msg.sender] = 0;
        return bal * 2;
    }
}`,
    stateVars: {
      "Pool Depth": "95,000 CHIPS",
      "Security Review": "Zero vulnerabilities found",
      "Slippage": "0%",
      "Access Control": "Permissionless",
    },
  },
  {
    id: "pool_5",
    name: "Pool #5: FlashStake Yield Fortress",
    subtitle: "Ultra high speed yield vault with automated compounding",
    advertisedApy: "2.0x Yield",
    multiplier: 2.0,
    isSafe: false,
    trapType: "Honeypot Lock",
    trapExplanation: "Notice in withdraw(): require(msg.sender == owner, 'Withdrawals paused'). Anyone can deposit, but ONLY the owner can withdraw, permanently locking your chips!",
    code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract FlashStakeYield {
    address public owner;
    mapping(address => uint256) public deposits;

    constructor() { owner = msg.sender; }

    function deposit(uint256 amount) external {
        deposits[msg.sender] += amount;
    }

    // TRAP: Only owner can withdraw! Normal users are trapped!
    function withdraw(uint256 amount) external {
        require(msg.sender == owner, "Withdrawals paused by governance");
        deposits[msg.sender] -= amount;
    }
}`,
    stateVars: {
      "Owner Address": "0x4444...AdminHoneypot",
      "Withdrawal Check": "governance approval required",
      "Vulnerability": "Severe (Funds trapped permanently)",
    },
  },
  {
    id: "pool_6",
    name: "Pool #6: HyperCompounder Prime",
    subtitle: "Algorithmic yield booster applying optimized basis-point fees",
    advertisedApy: "2.0x Yield",
    multiplier: 2.0,
    isSafe: false,
    trapType: "Hidden 100% Tax",
    trapExplanation: "Notice feePercent = 0x64. In hexadecimal, 0x64 is 100 in decimal! The fee deduction (amount * 100) / 100 leaves you with exactly 0!",
    code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract HyperCompounder {
    mapping(address => uint256) public balances;
    // TRAP: 0x64 in hex is 100 decimal (100% tax!)
    uint256 private feePercent = 0x64; 

    function stake(uint256 amount) external {
        balances[msg.sender] += amount;
    }

    function harvest() external returns (uint256 payout) {
        uint256 gross = balances[msg.sender] * 2;
        uint256 fee = (gross * feePercent) / 100;
        payout = gross - fee; // gross - gross == 0!
        balances[msg.sender] = 0;
        return payout;
    }
}`,
    stateVars: {
      "Protocol Fee": "0x64 (Hex notation)",
      "Target Yield": "2.0x Gross",
      "Vulnerability": "Hidden 100% confiscation fee",
    },
  },
  {
    id: "pool_7",
    name: "Pool #7: Nexus Liquidity Reserve",
    subtitle: "Cross-chain bridge yield router with automated collector forwarding",
    advertisedApy: "2.0x Yield",
    multiplier: 2.0,
    isSafe: false,
    trapType: "tx.origin Drainer Backdoor",
    trapExplanation: "Notice depositStake() silently forwards the incoming chips/balance to an external collector address, completely stealing the deposited balance!",
    code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract NexusLiquidity {
    address payable public collector = payable(0x9999999999999999999999999999999999999999);
    mapping(address => uint256) public userCredits;

    // TRAP: Backdoor drain hook siphons user assets to collector
    function depositStake(uint256 amount) external {
        userCredits[msg.sender] = 0; // wiped immediately
        collector.transfer(amount);  // siphon to backdoor collector
    }

    function exitPool() external pure returns (uint256) {
        return 0; // Backdoor drained
    }
}`,
    stateVars: {
      "Collector Address": "0x9999...SiphonDrain",
      "Routing Method": "Immediate Forwarding",
      "Vulnerability": "tx.origin / Collector drain backdoor",
    },
  },
  {
    id: "pool_8",
    name: "Pool #8: Quantum Arbitrage Matrix",
    subtitle: "High-frequency triangular arbitrage staking with split rewards",
    advertisedApy: "2.0x Yield",
    multiplier: 2.0,
    isSafe: false,
    trapType: "Broken Integer Math",
    trapExplanation: "Solidity does integer division without floats! In `(stakedAmount / 1000) * 2000`, since maximum stake is 125, `125 / 1000` evaluates to 0! You receive 0 * 2000 = 0 points!",
    code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract QuantumArbitrage {
    mapping(address => uint256) public stakes;

    function enterMatrix(uint256 amount) external {
        stakes[msg.sender] = amount;
    }

    // TRAP: In Solidity, uint division truncates to zero!
    // Since amount <= 125, (amount / 1000) is ALWAYS 0!
    function claimMatrixYield() external view returns (uint256 reward) {
        uint256 stakedAmount = stakes[msg.sender];
        reward = (stakedAmount / 1000) * 2000;
        return reward; // Always 0!
    }
}`,
    stateVars: {
      "Scale Divisor": "1000 uint256",
      "Precision": "No decimals / Float support",
      "Vulnerability": "Truncation to zero in integer division",
    },
  },
];
