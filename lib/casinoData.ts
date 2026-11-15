export interface CasinoPool {
  id: string;
  name: string;
  subtitle: string;
  advertisedApy: string;
  multiplier: number; // +2.0 for safe, -1.0 for unsafe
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
    name: "Pool #3: FlashStake Yield Fortress",
    subtitle: "Ultra high speed yield vault with automated compounding",
    advertisedApy: "2.0x Yield (Advertised)",
    multiplier: -1.0,
    isSafe: false,
    trapType: "Honeypot Lock (Owner-Only Withdraw)",
    trapExplanation: "Notice in withdraw(): require(msg.sender == owner, 'Withdrawals paused by governance'). Anyone can deposit, but ONLY the owner can withdraw! Your chips are confiscated and -1.0x penalty is deducted from winning points.",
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
      "Vulnerability": "Severe: Funds trapped permanently",
    },
  },
  {
    id: "pool_4",
    name: "Pool #4: HyperCompounder Prime",
    subtitle: "Algorithmic yield booster applying optimized basis-point fees",
    advertisedApy: "2.0x Yield (Advertised)",
    multiplier: -1.0,
    isSafe: false,
    trapType: "Hidden 100% Tax (0x64 Hex)",
    trapExplanation: "Notice feePercent = 0x64. In hexadecimal, 0x64 is 100 in decimal (100% tax)! The fee deduction wipes out the entire balance, and -1.0x penalty is deducted from winning points.",
    code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract HyperCompounder {
    mapping(address => uint256) public balances;
    // TRAP: 0x64 in hex is 100 in decimal (100% tax!)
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
      "Protocol Fee": "0x64 (100% in decimal)",
      "Target Yield": "2.0x Gross",
      "Vulnerability": "Hidden 100% confiscation fee",
    },
  },
];
