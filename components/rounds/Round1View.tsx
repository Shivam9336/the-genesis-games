"use client";

import React, { useState } from "react";
import {
  Zap,
  RotateCcw,
  Terminal,
  CheckCircle2,
  Lock,
  Unlock,
  Play,
  Eye,
  Flame,
  KeyRound,
  Users2,
} from "lucide-react";
import { Team } from "@/lib/types";
import { playSound } from "@/lib/sound";

interface Round1ViewProps {
  team: Team;
  onRefreshTeam: () => void;
  isLocked?: boolean;
}

// Standardized button style for all function call buttons in Round 1
const ACTION_BTN_STYLE =
  "w-48 h-10 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-indigo-600 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-indigo-600/20 border border-indigo-400/30 shrink-0";

export default function Round1View({ team, onRefreshTeam, isLocked }: Round1ViewProps) {
  const [activeTab, setActiveTab] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [gasPrice, setGasPrice] = useState<number>(team?.round1?.gasPriceGwei ?? 20);
  const [limitInput, setLimitInput] = useState<string>("1000");
  const [withdrawAmountInput, setWithdrawAmountInput] = useState<string>("1000");
  const [pinInput, setPinInput] = useState<string>("");
  const [passphraseInput, setPassphraseInput] = useState<string>("");
  const [calling, setCalling] = useState<string | null>(null);

  const r1 = team?.round1 || ({} as any);
  const v1 = r1?.vault1 || { balance: 50, admin: "0x000000000000000000000000000000000000dEaD", isDrained: false };
  const v2 = r1?.vault2 || { balance: 1000, withdrawalLimit: 100, isDrained: false };
  const v3 = r1?.vault3 || { balance: 500, isDrained: false, secretPinRevealed: false };
  const v4 = r1?.vault4 || { balance: 250, isUnlocked: false, isDrained: false };
  const v5 = r1?.vault5 || { balance: 500, currentApprovals: 0, requiredApprovals: 3, isDrained: false };

  const handleAction = async (vault: number, action: string, params?: any) => {
    if (isLocked) return;
    setCalling(action);
    playSound("click");

    try {
      const res = await fetch("/api/round1/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamId: team.id,
          vault,
          action,
          params,
          gasPriceGwei: Number(gasPrice),
        }),
      });

      if (res.status === 404) {
        localStorage.removeItem("zero_day_team");
        window.location.reload();
        return;
      }

      const data = await res.json();
      if (res.ok) {
        if (data.pointsAwarded) {
          playSound("success");
        } else {
          playSound("unlock");
        }
      } else {
        playSound("error");
      }
      onRefreshTeam();
    } catch (err) {
      playSound("error");
    } finally {
      setCalling(null);
    }
  };

  const handleResetVault = async (vault: number) => {
    if (isLocked) return;
    playSound("click");
    try {
      await fetch("/api/round1/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamId: team.id, vault }),
      });
      onRefreshTeam();
    } catch (err) {
      console.error(err);
    }
  };

  const vault1Code = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract VaultOne {
    address public admin;
    uint256 public vaultBalance;

    constructor() {
        admin = 0x000000000000000000000000000000000000dEaD;
        vaultBalance = 50 ether;
    }

    // BUG: Missing access control modifier (onlyOwner)!
    // Anyone can invoke this to overwrite the admin address!
    function makeAdmin() public {
        admin = msg.sender;
    }

    function sweepAllFunds() public {
        require(msg.sender == admin, "Not admin: Access Denied");
        vaultBalance = 0;
        // Transferred 50 ETH to msg.sender
    }
}`;

  const vault2Code = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract VaultTwo {
    uint256 public vaultBalance = 1000; // CLUB Tokens
    uint256 public withdrawalLimit = 100;
    address public owner;

    constructor() {
        owner = msg.sender;
    }

    // BUG: Public configuration function missing onlyOwner modifier!
    // Anyone can raise the withdrawalLimit up to 1000!
    function setLimit(uint256 newLimit) public {
        require(newLimit <= 1000, "Limit cannot exceed 1000");
        withdrawalLimit = newLimit;
    }

    function withdraw(uint256 amount) public {
        require(amount <= withdrawalLimit, "Exceeds withdrawal limit");
        require(vaultBalance >= amount, "Insufficient vault balance");
        vaultBalance -= amount;
        // Transferred amount of CLUB tokens to msg.sender
    }
}`;

  const vault3Code = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract VaultThree {
    uint256 private secretPin = 7392;
    uint256 public vaultBalance = 500 ether;

    // View function: inspectable in contract ABI / Storage
    function readSecretPin() external pure returns (uint256) {
        return 7392;
    }

    function emergencyDrain(uint256 pin) external payable {
        // Condition 1: Gas price must match the protocol emergency channel (42 Gwei)
        require(tx.gasprice == 42, "Invalid gas price: must be exactly 42 Gwei");
        
        // Condition 2: Secret PIN must match internal authorization code
        require(pin == secretPin, "Wrong PIN: Drain sequence rejected");
        
        // Condition 3: No ETH attached
        require(msg.value == 0, "Do not send ETH with drain");
        
        vaultBalance = 0;
        // Transferred 500 ETH to msg.sender
    }
}`;

  const vault4Code = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract VaultFour {
    uint256 public vaultBalance = 250 ether;
    bool public isUnlocked = false;

    // HASH LOCK: keccak256 hash of Bitcoin creator's first name
    // Pre-computed hash of "SATOSHI"
    bytes32 public constant HASH_LOCK = 0x6e268f700057088d8ec80e14ff889498ca6e2c3fb66810c9d7d242634360eacb;

    function unlockVault(string memory secretPassphrase) public {
        require(
            keccak256(abi.encodePacked(secretPassphrase)) == HASH_LOCK,
            "Incorrect secret passphrase!"
        );
        isUnlocked = true;
    }

    function drainFunds() public {
        require(isUnlocked, "Vault is still locked!");
        vaultBalance = 0;
        // Transferred 250 ETH to msg.sender
    }
}`;

  const vault5Code = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract VaultFive {
    uint256 public vaultBalance = 500 ether;
    uint256 public requiredApprovals = 3;
    uint256 public currentApprovals = 0;

    // BUG: Missing tracking of who voted (mapping(address => bool) hasVoted)!
    // A single caller can repeatedly invoke approveDrain() to reach threshold!
    function approveDrain() public {
        // Missing: require(!hasVoted[msg.sender], "Already approved");
        currentApprovals += 1;
    }

    function claimMultiSigTreasury() public {
        require(currentApprovals >= requiredApprovals, "Need at least 3 approvals");
        vaultBalance = 0;
        // Transferred 500 ETH to msg.sender
    }
}`;

  return (
    <div className="max-w-7xl mx-auto space-y-6 font-mono animate-fadeIn">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 md:p-5 rounded-2xl bg-[#0e121d] border border-slate-700/70 shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-500/40 font-bold uppercase tracking-wider">
              Round 01
            </span>
            <h1 className="text-xl font-bold text-white tracking-wide">HACK THE VAULT</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Exploit 5 vulnerable smart contracts in your isolated sandbox session (200 Pts each &middot; 1,000 Pts Max).
          </p>
        </div>

        {/* Vault Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 1, label: "Vault 1", pts: 200, drained: v1?.isDrained },
            { id: 2, label: "Vault 2", pts: 200, drained: v2?.isDrained },
            { id: 3, label: "Vault 3", pts: 200, drained: v3?.isDrained },
            { id: 4, label: "Vault 4", pts: 200, drained: v4?.isDrained },
            { id: 5, label: "Vault 5", pts: 200, drained: v5?.isDrained },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as 1 | 2 | 3 | 4 | 5)}
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                activeTab === tab.id
                  ? "bg-indigo-600 border-indigo-400 text-white shadow-glowIndigo"
                  : "bg-[#141824] border-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              {tab.drained ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Lock className="w-3.5 h-3.5" />
              )}
              <span>{tab.label}</span>
              <span className="text-[10px] text-amber-300/80">({tab.pts}p)</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Panel: Solidity Code Viewer (6 Cols) */}
        <div className="lg:col-span-6 rounded-2xl bg-[#0e121d] border border-slate-700/70 overflow-hidden flex flex-col shadow-lg">
          <div className="px-4 py-3 bg-[#141824] border-b border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-300 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-indigo-400" />
              {activeTab === 1
                ? "VaultOne.sol"
                : activeTab === 2
                ? "VaultTwo.sol"
                : activeTab === 3
                ? "VaultThree.sol"
                : activeTab === 4
                ? "VaultFour.sol"
                : "VaultFive.sol"}
            </span>
            <span className="text-[11px] text-slate-500">Read-Only Solidity Viewer</span>
          </div>

          <div className="p-4 flex-1 overflow-x-auto text-xs font-mono bg-black/50 text-slate-300">
            <pre className="leading-relaxed">
              {(activeTab === 1
                ? vault1Code
                : activeTab === 2
                ? vault2Code
                : activeTab === 3
                ? vault3Code
                : activeTab === 4
                ? vault4Code
                : vault5Code
              )
                .split("\n")
                .map((line, idx) => (
                  <div key={idx} className="table-row">
                    <span className="table-cell pr-4 text-slate-600 select-none text-right w-8">
                      {idx + 1}
                    </span>
                    <span
                      className={`table-cell ${
                        line.includes("// BUG")
                          ? "text-rose-400 font-bold bg-rose-950/20 px-1 rounded"
                          : line.includes("require")
                          ? "text-amber-300"
                          : line.includes("function")
                          ? "text-indigo-300 font-semibold"
                          : line.includes("public")
                          ? "text-sky-300"
                          : line.includes("//")
                          ? "text-slate-500 italic"
                          : "text-slate-300"
                      }`}
                    >
                      {line}
                    </span>
                  </div>
                ))}
            </pre>
          </div>
        </div>

        {/* Right Panel: State Card & Execution Console (6 Cols) */}
        <div className="lg:col-span-6 space-y-4 flex flex-col">
          {/* Live Contract State Card */}
          <div className="p-4 rounded-2xl bg-[#0e121d] border border-slate-700/70 shadow-lg">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
              <span className="text-xs font-bold text-white flex items-center gap-2">
                <Zap className="w-4 h-4 text-indigo-400" /> LIVE CONTRACT STATE
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-950/60 text-indigo-300 border border-indigo-500/30">
                  ISOLATED SESSION
                </span>
                <button
                  onClick={() => handleResetVault(activeTab)}
                  disabled={isLocked}
                  className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              </div>
            </div>

            {/* State Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-black/40 border border-slate-800">
                <span className="text-slate-400 block text-[11px]">Vault Balance:</span>
                <span className="text-base font-bold text-amber-400 font-mono">
                  {activeTab === 1
                    ? `${v1.balance} ETH`
                    : activeTab === 2
                    ? `${v2.balance} CLUB`
                    : activeTab === 3
                    ? `${v3.balance} ETH`
                    : activeTab === 4
                    ? `${v4.balance} ETH`
                    : `${v5.balance} ETH`}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-black/40 border border-slate-800">
                <span className="text-slate-400 block text-[11px]">Status:</span>
                <span
                  className={`text-xs font-bold flex items-center gap-1 mt-1 ${
                    (activeTab === 1 && v1.isDrained) ||
                    (activeTab === 2 && v2.isDrained) ||
                    (activeTab === 3 && v3.isDrained) ||
                    (activeTab === 4 && v4.isDrained) ||
                    (activeTab === 5 && v5.isDrained)
                      ? "text-emerald-400"
                      : "text-indigo-400"
                  }`}
                >
                  {(activeTab === 1 && v1.isDrained) ||
                  (activeTab === 2 && v2.isDrained) ||
                  (activeTab === 3 && v3.isDrained) ||
                  (activeTab === 4 && v4.isDrained) ||
                  (activeTab === 5 && v5.isDrained) ? (
                    <>
                      <Unlock className="w-3.5 h-3.5" /> DRAINED (+AWARDED)
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" /> LOCKED / ARMED
                    </>
                  )}
                </span>
              </div>

              {activeTab === 1 && (
                <>
                  <div className="col-span-2 p-2.5 rounded-xl bg-black/40 border border-slate-800">
                    <span className="text-slate-400 block text-[11px]">Contract `admin`:</span>
                    <span className="text-xs text-slate-200 font-mono break-all">{v1.admin}</span>
                  </div>
                  <div className="col-span-2 p-2.5 rounded-xl bg-black/40 border border-slate-800">
                    <span className="text-slate-400 block text-[11px]">Your Wallet (`msg.sender`):</span>
                    <span className="text-xs text-indigo-300 font-mono break-all">
                      {team.walletAddress}
                    </span>
                  </div>
                </>
              )}

              {activeTab === 2 && (
                <div className="col-span-2 p-2.5 rounded-xl bg-black/40 border border-slate-800">
                  <span className="text-slate-400 block text-[11px]">Current `withdrawalLimit`:</span>
                  <span className="text-base font-bold text-sky-400 font-mono">
                    {v2.withdrawalLimit} Tokens
                  </span>
                </div>
              )}

              {activeTab === 3 && (
                <div className="col-span-2 p-2.5 rounded-xl bg-black/40 border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Secret PIN Status:</span>
                    <span className="text-xs text-white">
                      {v3.secretPinRevealed ? (
                        <strong className="text-emerald-400">Revealed: 7392</strong>
                      ) : (
                        "Hidden in Storage"
                      )}
                    </span>
                  </div>
                  <button
                    onClick={() => handleAction(3, "readSecretPin")}
                    disabled={isLocked || calling !== null}
                    className={ACTION_BTN_STYLE}
                  >
                    <Eye className="w-3.5 h-3.5" /> readSecretPin()
                  </button>
                </div>
              )}

              {activeTab === 4 && (
                <div className="col-span-2 p-2.5 rounded-xl bg-black/40 border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Vault 4 Lock State:</span>
                    <span className="text-xs text-white">
                      {v4.isUnlocked ? (
                        <strong className="text-emerald-400 font-bold">UNLOCKED (Ready to drain)</strong>
                      ) : (
                        <span className="text-amber-400">LOCKED (Hash verification required)</span>
                      )}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono">
                    Target: <code className="text-indigo-300">HASH_LOCK</code>
                  </span>
                </div>
              )}

              {activeTab === 5 && (
                <div className="col-span-2 p-2.5 rounded-xl bg-black/40 border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Approval Progress:</span>
                    <span className="text-sm font-bold font-mono text-white">
                      {v5.currentApprovals} / {v5.requiredApprovals} Approvals Recorded
                    </span>
                  </div>
                  <div className="text-right">
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                        v5.currentApprovals >= v5.requiredApprovals
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                          : "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                      }`}
                    >
                      {v5.currentApprovals >= v5.requiredApprovals ? "Threshold Met" : "Threshold Pending"}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Transaction Execution Console */}
          <div className="p-4 rounded-2xl bg-[#0e121d] border border-slate-700/70 shadow-lg space-y-4">
            {/* Global Gas Price Setting */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-slate-800">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <Flame className="w-4 h-4 text-amber-400" />
                <span>Simulated Gas Price:</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={gasPrice}
                  onChange={(e) => setGasPrice(Number(e.target.value))}
                  disabled={isLocked}
                  className="w-20 px-2.5 py-1 bg-[#141824] border border-slate-700 rounded-lg text-xs text-amber-400 font-mono text-center focus:border-amber-400 outline-none"
                />
                <span className="text-xs text-slate-400">Gwei</span>
              </div>
            </div>

            {/* Interactive Function Call Cards */}
            {activeTab === 1 && (
              <div className="space-y-3">
                {/* makeAdmin() Card */}
                <div className="p-3.5 rounded-xl bg-[#141824] border border-slate-800 flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <span className="text-xs font-bold text-indigo-300 font-mono">
                      function makeAdmin() public
                    </span>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Sets <code className="text-white">admin = msg.sender</code> without permission checks.
                    </p>
                  </div>
                  <button
                    onClick={() => handleAction(1, "makeAdmin")}
                    disabled={isLocked || calling !== null}
                    className={ACTION_BTN_STYLE}
                  >
                    <Play className="w-3.5 h-3.5" /> Call makeAdmin()
                  </button>
                </div>

                {/* sweepAllFunds() Card */}
                <div className="p-3.5 rounded-xl bg-[#141824] border border-slate-800 flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <span className="text-xs font-bold text-amber-300 font-mono">
                      function sweepAllFunds() public
                    </span>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Drains all 50 ETH. Requires <code className="text-white">msg.sender == admin</code>.
                    </p>
                  </div>
                  <button
                    onClick={() => handleAction(1, "sweepAllFunds")}
                    disabled={isLocked || calling !== null || v1.isDrained}
                    className={ACTION_BTN_STYLE}
                  >
                    <Zap className="w-3.5 h-3.5" /> Sweep Funds (200p)
                  </button>
                </div>
              </div>
            )}

            {activeTab === 2 && (
              <div className="space-y-3">
                {/* setLimit Card */}
                <div className="p-3.5 rounded-xl bg-[#141824] border border-slate-800 space-y-2">
                  <span className="text-xs font-bold text-indigo-300 font-mono">
                    function setLimit(uint256 newLimit) public
                  </span>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      placeholder="e.g. 1000"
                      value={limitInput}
                      onChange={(e) => setLimitInput(e.target.value)}
                      disabled={isLocked}
                      className="flex-1 px-3 py-2 bg-black/50 border border-slate-700 rounded-xl text-xs text-white font-mono outline-none focus:border-indigo-500"
                    />
                    <button
                      onClick={() => handleAction(2, "setLimit", { newLimit: limitInput })}
                      disabled={isLocked || calling !== null}
                      className={ACTION_BTN_STYLE}
                    >
                      <Play className="w-3.5 h-3.5" /> Set Limit
                    </button>
                  </div>
                </div>

                {/* withdraw Card */}
                <div className="p-3.5 rounded-xl bg-[#141824] border border-slate-800 space-y-2">
                  <span className="text-xs font-bold text-amber-300 font-mono">
                    function withdraw(uint256 amount) public
                  </span>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      placeholder="Amount to withdraw"
                      value={withdrawAmountInput}
                      onChange={(e) => setWithdrawAmountInput(e.target.value)}
                      disabled={isLocked}
                      className="flex-1 px-3 py-2 bg-black/50 border border-slate-700 rounded-xl text-xs text-white font-mono outline-none focus:border-indigo-500"
                    />
                    <button
                      onClick={() =>
                        handleAction(2, "withdraw", { amount: withdrawAmountInput })
                      }
                      disabled={isLocked || calling !== null || v2.isDrained}
                      className={ACTION_BTN_STYLE}
                    >
                      <Zap className="w-3.5 h-3.5" /> Withdraw (200p)
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 3 && (
              <div className="space-y-3">
                {/* emergencyDrain Card */}
                <div className="p-3.5 rounded-xl bg-[#141824] border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-300 font-mono">
                      function emergencyDrain(uint256 pin) external
                    </span>
                    <span className="text-[10px] text-amber-400">
                      Gas Price Must Be: 42 Gwei
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="text"
                      placeholder="Enter 4-digit PIN..."
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value)}
                      disabled={isLocked}
                      className="flex-1 px-3 py-2 bg-black/50 border border-slate-700 rounded-xl text-xs text-white font-mono outline-none focus:border-indigo-500"
                    />
                    <button
                      onClick={() => handleAction(3, "emergencyDrain", { pin: pinInput })}
                      disabled={isLocked || calling !== null || v3.isDrained}
                      className={ACTION_BTN_STYLE}
                    >
                      <Zap className="w-3.5 h-3.5" /> Drain (200 Pts)
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Set Gas Price to <strong className="text-amber-400">42 Gwei</strong> and enter PIN from <code className="text-indigo-300">readSecretPin()</code>.
                  </p>
                </div>
              </div>
            )}

            {activeTab === 4 && (
              <div className="space-y-3">
                {/* unlockVault Card */}
                <div className="p-3.5 rounded-xl bg-[#141824] border border-slate-800 space-y-2">
                  <span className="text-xs font-bold text-indigo-300 font-mono">
                    function unlockVault(string memory secretPassphrase) public
                  </span>
                  <div className="flex items-center gap-3">
                    <input
                      type="text"
                      placeholder="Passphrase (e.g. Bitcoin creator's name)..."
                      value={passphraseInput}
                      onChange={(e) => setPassphraseInput(e.target.value)}
                      disabled={isLocked}
                      className="flex-1 px-3 py-2 bg-black/50 border border-slate-700 rounded-xl text-xs text-white font-mono outline-none focus:border-indigo-500"
                    />
                    <button
                      onClick={() => handleAction(4, "unlockVault", { secretWord: passphraseInput })}
                      disabled={isLocked || calling !== null}
                      className={ACTION_BTN_STYLE}
                    >
                      <KeyRound className="w-3.5 h-3.5" /> Unlock Vault
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Check the contract comment hint: Creator of Bitcoin's first name in ALL-CAPS (<code className="text-indigo-300">SATOSHI</code>).
                  </p>
                </div>

                {/* drainFunds Card */}
                <div className="p-3.5 rounded-xl bg-[#141824] border border-slate-800 flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <span className="text-xs font-bold text-amber-300 font-mono">
                      function drainFunds() public
                    </span>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Drains 250 ETH once <code className="text-white">isUnlocked == true</code>.
                    </p>
                  </div>
                  <button
                    onClick={() => handleAction(4, "drainFunds")}
                    disabled={isLocked || calling !== null || v4.isDrained}
                    className={ACTION_BTN_STYLE}
                  >
                    <Zap className="w-3.5 h-3.5" /> Drain Funds (200p)
                  </button>
                </div>
              </div>
            )}

            {activeTab === 5 && (
              <div className="space-y-3">
                {/* approveDrain Card */}
                <div className="p-3.5 rounded-xl bg-[#141824] border border-slate-800 flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <span className="text-xs font-bold text-indigo-300 font-mono">
                      function approveDrain() public
                    </span>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Increments approval count. Vulnerable to Sybil/repeat invocations.
                    </p>
                  </div>
                  <button
                    onClick={() => handleAction(5, "approveDrain")}
                    disabled={isLocked || calling !== null}
                    className={ACTION_BTN_STYLE}
                  >
                    <Users2 className="w-3.5 h-3.5" /> Approve (+1 Vote)
                  </button>
                </div>

                {/* claimMultiSigTreasury Card */}
                <div className="p-3.5 rounded-xl bg-[#141824] border border-slate-800 flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <span className="text-xs font-bold text-amber-300 font-mono">
                      function claimMultiSigTreasury() public
                    </span>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Drains 500 ETH once <code className="text-white">currentApprovals &gt;= 3</code>.
                    </p>
                  </div>
                  <button
                    onClick={() => handleAction(5, "claimMultiSigTreasury")}
                    disabled={isLocked || calling !== null || v5.isDrained}
                    className={ACTION_BTN_STYLE}
                  >
                    <Zap className="w-3.5 h-3.5" /> Claim MultiSig (200p)
                  </button>
                </div>
              </div>
            )}

            {/* Terminal Log Console */}
            <div className="rounded-xl bg-black/80 border border-slate-800 overflow-hidden">
              <div className="px-3 py-2 bg-[#141824] border-b border-slate-800 flex items-center justify-between text-[11px]">
                <span className="text-slate-400 flex items-center gap-1.5 font-bold">
                  <Terminal className="w-3.5 h-3.5 text-indigo-400" /> CONSOLE LOG
                </span>
                <span className="text-slate-500">Sandbox EVM</span>
              </div>
              <div className="p-3 max-h-40 overflow-y-auto space-y-1.5 text-[11px] font-mono">
                {(r1?.terminalLogs || []).map((log: any) => (
                  <div
                    key={log.id}
                    className={`leading-relaxed ${
                      log.type === "success"
                        ? "text-emerald-400"
                        : log.type === "error"
                        ? "text-rose-400"
                        : "text-slate-400"
                    }`}
                  >
                    <span className="text-slate-600 mr-2">
                      [{new Date(log.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}]
                    </span>
                    {log.message}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
