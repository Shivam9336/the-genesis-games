# The Genesis Games — 4-Round Simulated Web3 Contest Platform

A complete, production-ready, full-stack web application for a beginner-friendly college blockchain cybersecurity contest called **"The Genesis Games"**.

---

## 1. Core Architecture & Philosophy
- **100% Simulated Environment:** Zero external RPC keys, no MetaMask, Sepolia, or Etherscan required. Every contract state, gas setting, block explorer record, and transaction is simulated locally with isolated per-participant states.
- **Instant Name-Based Entry:** Participants simply enter their name when visiting the website to immediately enter the contest.
- **No Elimination:** All registered squads play all 4 rounds from start to finish.
- **Equal Round Weighting (4,000 Points Max):** Every team starts at `0` points on the leaderboard.
  - **Round 1 (Hack the Vault):** 1,000 Points Max
  - **Round 2 (On-Chain Forensics):** 1,000 Points Max
  - **Round 3 (The Honeypot Casino):** 1,000 Points Max
  - **Round 4 (Block Builder Royale):** 1,000 Points Max (2 Puzzles &times; 500 Points)
  - **Total Maximum Score:** **4,000 Points**
- **Admin-Controlled Flow & Visual-Only Timers:**
  - Timer hitting `00:00` displays `"00:00 — OVER TIME"` for urgency and never locks inputs or advances rounds automatically.
  - Only the Admin controls round transitions, visual timers, and input locks via `/admin`.
- **Persistent Local Store:** Runs out-of-the-box with persistent JSON atomic storage in `data/store.json`.

---

## 2. Quick Start & Terminal Commands

### Installation
```bash
npm install
```

### Initialize Clean State
```bash
npm run seed
```

### Run in Development Mode
```bash
npm run dev
```

### Build & Run in Production Mode
```bash
npm run build
npm start
```

The application is accessible at:
- **Participant Arena / Enter Contest:** [http://localhost:3000](http://localhost:3000) or [http://localhost:3000/play](http://localhost:3000/play)
- **Public Auditorium Scoreboard:** [http://localhost:3000/leaderboard](http://localhost:3000/leaderboard)
- **Admin Control Panel:** [http://localhost:3000/admin](http://localhost:3000/admin)

---

## 3. Round Breakdown & Solutions Guide

### Round 1: Hack the Vault (1,000 Points Max &middot; 5 Vaults @ 200 Pts Each)
- **Vault 1 — The Public Admin Bug (200 Pts):**
  - *Bug:* `sweepAllFunds()` checks `require(msg.sender == admin)`. The developer left `function makeAdmin() public { admin = msg.sender; }` unprotected without `onlyOwner`.
  - *Solution:* Call `makeAdmin()` to claim admin privileges, then call `sweepAllFunds()`. Vault drains to 0 (+200 pts).
- **Vault 2 — The Withdrawal Limit Bypass (200 Pts):**
  - *Bug:* `withdraw(uint256 amount)` checks `require(amount <= withdrawalLimit)`. However, `setLimit(uint256 newLimit)` checks `require(newLimit <= 1000)` without checking `onlyOwner`.
  - *Solution:* Call `setLimit(1000)` and then `withdraw(1000)` (or withdraw 100 ten times). When balance hits 0 (+200 pts).
- **Vault 3 — The Gas Fee & Secret Pin Lock (200 Pts):**
  - *Bug:* `emergencyDrain(uint256 pin)` checks `tx.gasprice == 42` and `pin == secretPin`.
  - *Solution:* Click `readSecretPin()` to discover PIN `7392`. Set Simulated Gas Price to `42 Gwei` at the top of the console. Enter `7392` into `emergencyDrain(pin)` and execute (+200 pts).
- **Vault 4 — The Passphrase Hash Lock (200 Pts):**
  - *Bug:* `unlockVault(string memory secretPassphrase)` requires matching `HASH_LOCK = keccak256("SATOSHI")`.
  - *Solution:* Enter `SATOSHI` into `unlockVault()` and execute. Once `isUnlocked == true`, call `drainFunds()` to drain 250 ETH (+200 pts).
- **Vault 5 — The Multi-Sig Sybil Approval Bug (200 Pts):**
  - *Bug:* `approveDrain()` increments `currentApprovals` without checking if `msg.sender` has already voted.
  - *Solution:* Call `approveDrain()` 3 times until `currentApprovals >= 3`, then call `claimMultiSigTreasury()` to drain 500 ETH (+200 pts).

### Round 2: On-Chain Forensics (1,000 Points Max)
Trace a simulated 1,000,000 `CLUB` heist across the built-in mini block explorer:
- **Starting Point:** `0x1111979b0c609A5a8C6734125b0451C2e591DA3b` (Victim Vault).
- **Checkpoint 1 (200 Pts):** Initial hacker draining wallet:
  - *Answer:* `0xdeadBEEF8928372b6471448b11162491aD46dEAd`
- **Checkpoint 2 (200 Pts):** Secret phrase inside heist tx input data (toggle Hex-to-UTF8):
  - *Answer:* `ZERO_DAY_BREACH`
- **Checkpoint 3 (200 Pts):** Tornado Mixer address receiving 950,000 CLUB:
  - *Answer:* `0x77776a9117b2b73010b91e7041f0212dbd1c7777`
- **Checkpoint 4 (200 Pts):** Accomplice wallet receiving 20% cut (190,000 SHADOW):
  - *Answer:* `0x8888c39e240a1b244793fdf6c63a76bbd5068888`
- **Checkpoint 5 (200 Pts):** True identity (ENS name) of initial gas funder:
  - *Answer:* `moriarty.eth`

### Round 3: The Honeypot Casino (1,000 Points Max)
Audit 8 short contracts with 500 virtual staking chips (Max 125 chips per pool).
- **4 Safe Contracts (2.0x Payout -> 125 &times; 2 = 250 Pts each = 1,000 Pts Max):**
  - `Pool #1`: Timelocked Staking Escrow (clean standard escrow)
  - `Pool #2`: Proportional Dividend Vault (clean proportional math)
  - `Pool #3`: Linear Reward Distributor (clean continuous emission)
  - `Pool #4`: Decentralized Liquidity Pool (clean symmetric AMM LP)
- **4 Trap Contracts (0 Points / Slashes Chips):**
  - `Pool #5`: Honeypot Lock (`require(msg.sender == owner)` traps normal users)
  - `Pool #6`: Hidden 100% Tax (`feePercent = 0x64;` which is 100% in decimal)
  - `Pool #7`: `tx.origin` Drainer Backdoor (deposit forwards balance to external collector)
  - `Pool #8`: Broken Integer Math (`(stakedAmount / 1000) * 2000;` truncates to 0 in Solidity integer division)
- *Settlement:* Admin clicks **"End & Grade Round 3"** to batch-score all participants.

### Round 4: Block Builder Royale (1,000 Points Max — 2 Puzzles &times; 500 Pts)
Sequence mempool transactions into fixed block slots to extract maximum gas tips without triggering reverts (-100 pts per revert):
- **Puzzle 1 (3 Slots | Max 500 Pts):**
  - Optimal Sequence: `Tx #4: updateOracle(20) (+100)` &rarr; `Tx #3: flashArb() (+200)` &rarr; `Tx #5: emergencyPause() (+200)` = **500 Points**!
- **Puzzle 2 (4 Slots | Max 500 Pts):**
  - Optimal Sequence: `Tx #1: stake(600) (+50)` &rarr; `Tx #2: activateDoubleTips() (+50)` &rarr; `Tx #3: claimValidatorReward() (100 * 2 = +200)` &rarr; `Tx #4: slashHacker() (100 * 2 = +200)` = **500 Points**!
