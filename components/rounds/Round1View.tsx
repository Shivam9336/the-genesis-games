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
  Shield,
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

  // Parameter inputs
  const [authCodeInput, setAuthCodeInput] = useState<string>("");
  const [limitInput, setLimitInput] = useState<string>("");
  const [withdrawAmountInput, setWithdrawAmountInput] = useState<string>("");
  const [securityKeyInput, setSecurityKeyInput] = useState<string>("");
  const [passphraseInput, setPassphraseInput] = useState<string>("");
  const [calling, setCalling] = useState<string | null>(null);

  const r1 = team?.round1 || ({} as any);
  const v1 = r1?.vault1 || { balance: 50, owner: "0x000000000000000000000000000000000000dEaD", isDrained: false };
  const v2 = r1?.vault2 || { balance: 1000, withdrawalLimit: 100, isDrained: false };
  const v3 = r1?.vault3 || { balance: 500, isDrained: false, storageHashRevealed: false };
  const v4 = r1?.vault4 || { balance: 250, isUnlocked: false, isDrained: false };
  const v5 = r1?.vault5 || { balance: 500, votes: 0, quorum: 3, hasStake: false, isDrained: false };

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
    address public owner;
    uint256 public vaultBalance;
    uint256 private salt = 42;

    constructor() {
        owner = address(0x000000000000000000000000000000000000dEaD);
        vaultBalance = 50 ether;
    }

    // HINT: Calculate the auth code using the contract's private salt (authCode == salt * 3)
    // to claim ownership of the vault before calling withdraw.
    function updateSecurity(uint256 authCode) external {
        require(authCode == salt * 3, "Verification failed: Invalid auth code");
        owner = msg.sender;
    }

    function withdraw() external {
        require(msg.sender == owner, "Unauthorized");
        vaultBalance = 0;
    }
}`;

  const vault2Code = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract VaultTwo {
    uint256 public vaultBalance = 1000;
    uint256 public withdrawalLimit = 100;

    // HINT: setLimit() lacks access control (onlyOwner)!
    // You can raise withdrawalLimit up to 1000 tokens before withdrawing.
    function setLimit(uint256 newLimit) external {
        require(newLimit <= 1000, "Limit cannot exceed 1000");
        withdrawalLimit = newLimit;
    }

    function withdraw(uint256 amount) external {
        require(amount <= withdrawalLimit, "Exceeds withdrawal limit");
        require(vaultBalance >= amount, "Insufficient vault balance");
        vaultBalance -= amount;
    }
}`;

  const vault3Code = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract VaultThree {
    uint256 public vaultBalance = 500 ether;
    uint256 private constant SEED = 0x1337;

    // HINT 1: Call getStorageHash() or calculate (0x1337 ^ 0x0ABC) to reveal the security key.
    function getStorageHash() external pure returns (uint256) {
        return SEED ^ 0x0ABC;
    }

    // HINT 2: The protocol channel requires an exact gas price of 42 Gwei
    // Set your Simulated Gas Price to 42 Gwei at the top of the console.
    function unlockEmergency(uint256 securityKey) external payable {
        require(tx.gasprice == 42, "Channel rejected: gas price mismatch");
        require(securityKey == (SEED ^ 0x0ABC), "Invalid security key");
        require(msg.value == 0, "No ETH allowed");
        
        vaultBalance = 0;
    }
}`;

  const vault4Code = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract VaultFour {
    uint256 public vaultBalance = 250 ether;
    bool public isUnlocked = false;

    // HINT: The commitment hash is keccak256 of the block #0 name in lowercase ("genesis")
    // Use previewHash("genesis") to inspect the hash output.
    bytes32 public constant COMMITMENT = 0xae340798e98ec72093a61f5ff051f67f6264ffea4a56a6442ed53ba7d4c9d919;

    function previewHash(string memory input) external pure returns (bytes32) {
        return keccak256(abi.encodePacked(input));
    }

    function submitPassphrase(string memory phrase) external {
        require(
            keccak256(abi.encodePacked(phrase)) == COMMITMENT,
            "Hash mismatch"
        );
        isUnlocked = true;
    }

    function drain() external {
        require(isUnlocked, "Locked");
        vaultBalance = 0;
    }
}`;

  const vault5Code = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract VaultFive {
    uint256 public vaultBalance = 500 ether;
    uint256 public quorum = 3;
    uint256 public votes;
    mapping(address => uint256) public stake;

    // HINT 1: First call registerVoter() to record your voter stake.
    function registerVoter() external {
        stake[msg.sender] = 1;
    }

    // HINT 2: Notice stake is not deducted and duplicate calls are not blocked!
    // A registered voter can invoke castVote() multiple times to reach the quorum of 3.
    function castVote() external {
        require(stake[msg.sender] > 0, "No voter stake registered");
        votes += 1;
    }

    function releaseBounty() external {
        require(votes >= quorum, "Quorum not reached");
        vaultBalance = 0;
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
            Exploit 5 smart contracts in your isolated sandbox session (200 Pts each &middot; 1,000 Pts Max).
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
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${activeTab === tab.id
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
                        line.includes("// HINT")
                          ? "text-amber-300 font-semibold bg-amber-950/25 px-1 rounded"
                          : line.includes("require")
                          ? "text-amber-300"
                          : line.includes("function")
                          ? "text-indigo-300 font-semibold"
                          : line.includes("external") || line.includes("public")
                          ? "text-sky-300"
                          : line.includes("//")
                          ? "text-slate-400 italic"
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
                    ? `${v1?.balance ?? 50} ETH`
                    : activeTab === 2
                      ? `${v2?.balance ?? 1000} CLUB`
                      : activeTab === 3
                        ? `${v3?.balance ?? 500} ETH`
                        : activeTab === 4
                          ? `${v4?.balance ?? 250} ETH`
                          : `${v5?.balance ?? 500} ETH`}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-black/40 border border-slate-800">
                <span className="text-slate-400 block text-[11px]">Status:</span>
                <span
                  className={`text-xs font-bold flex items-center gap-1 mt-1 ${(activeTab === 1 && v1?.isDrained) ||
                    (activeTab === 2 && v2?.isDrained) ||
                    (activeTab === 3 && v3?.isDrained) ||
                    (activeTab === 4 && v4?.isDrained) ||
                    (activeTab === 5 && v5?.isDrained)
                    ? "text-emerald-400"
                    : "text-indigo-400"
                    }`}
                >
                  {(activeTab === 1 && v1?.isDrained) ||
                    (activeTab === 2 && v2?.isDrained) ||
                    (activeTab === 3 && v3?.isDrained) ||
                    (activeTab === 4 && v4?.isDrained) ||
                    (activeTab === 5 && v5?.isDrained) ? (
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
                    <span className="text-slate-400 block text-[11px]">Contract `owner`:</span>
                    <span className="text-xs text-slate-200 font-mono break-all">{v1?.owner}</span>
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
                    {v2?.withdrawalLimit ?? 100} Tokens
                  </span>
                </div>
              )}

              {activeTab === 3 && (
                <div className="col-span-2 p-2.5 rounded-xl bg-black/40 border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Storage Hash:</span>
                    <span className="text-xs text-white font-mono">
                      {v3?.storageHashRevealed ? (
                        <strong className="text-emerald-400">6539</strong>
                      ) : (
                        "Unread (Call getStorageHash)"
                      )}
                    </span>
                  </div>
                  <button
                    onClick={() => handleAction(3, "getStorageHash")}
                    disabled={isLocked || calling !== null}
                    className={ACTION_BTN_STYLE}
                  >
                    <Eye className="w-3.5 h-3.5" /> getStorageHash()
                  </button>
                </div>
              )}

              {activeTab === 4 && (
                <div className="col-span-2 p-2.5 rounded-xl bg-black/40 border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Lock State:</span>
                    <span className="text-xs text-white font-mono">
                      {v4?.isUnlocked ? (
                        <strong className="text-emerald-400 font-bold">UNLOCKED</strong>
                      ) : (
                        <span className="text-amber-400">LOCKED</span>
                      )}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono">
                    Target: <code className="text-indigo-300">COMMITMENT</code>
                  </span>
                </div>
              )}

              {activeTab === 5 && (
                <div className="col-span-2 p-2.5 rounded-xl bg-black/40 border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Votes Recorded:</span>
                    <span className="text-sm font-bold font-mono text-white">
                      {v5?.votes ?? 0} / {v5?.quorum ?? 3}
                    </span>
                  </div>
                  <div>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded ${(v5?.votes ?? 0) >= (v5?.quorum ?? 3)
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                        : "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                        }`}
                    >
                      Stake: {v5?.hasStake ? "Registered" : "None"}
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

            {/* Interactive Function Call Cards (Without Spoilers / Hints) */}
            {activeTab === 1 && (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-[#141824] border border-slate-800 space-y-2">
                  <span className="text-xs font-bold text-indigo-300 font-mono">
                    function updateSecurity(uint256 authCode) external
                  </span>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      placeholder="uint256 authCode"
                      value={authCodeInput}
                      onChange={(e) => setAuthCodeInput(e.target.value)}
                      disabled={isLocked}
                      className="flex-1 px-3 py-2 bg-black/50 border border-slate-700 rounded-xl text-xs text-white font-mono outline-none focus:border-indigo-500"
                    />
                    <button
                      onClick={() => handleAction(1, "updateSecurity", { authCode: authCodeInput })}
                      disabled={isLocked || calling !== null}
                      className={ACTION_BTN_STYLE}
                    >
                      <Play className="w-3.5 h-3.5" /> updateSecurity()
                    </button>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#141824] border border-slate-800 flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <span className="text-xs font-bold text-indigo-300 font-mono">
                      function withdraw() external
                    </span>
                  </div>
                  <button
                    onClick={() => handleAction(1, "withdraw")}
                    disabled={isLocked || calling !== null || v1?.isDrained}
                    className={ACTION_BTN_STYLE}
                  >
                    <Zap className="w-3.5 h-3.5" /> withdraw()
                  </button>
                </div>
              </div>
            )}

            {activeTab === 2 && (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-[#141824] border border-slate-800 space-y-2">
                  <span className="text-xs font-bold text-indigo-300 font-mono">
                    function setLimit(uint256 newLimit) external
                  </span>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      placeholder="uint256 newLimit"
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
                      <Play className="w-3.5 h-3.5" /> setLimit()
                    </button>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#141824] border border-slate-800 space-y-2">
                  <span className="text-xs font-bold text-indigo-300 font-mono">
                    function withdraw(uint256 amount) external
                  </span>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      placeholder="uint256 amount"
                      value={withdrawAmountInput}
                      onChange={(e) => setWithdrawAmountInput(e.target.value)}
                      disabled={isLocked}
                      className="flex-1 px-3 py-2 bg-black/50 border border-slate-700 rounded-xl text-xs text-white font-mono outline-none focus:border-indigo-500"
                    />
                    <button
                      onClick={() =>
                        handleAction(2, "withdraw", { amount: withdrawAmountInput })
                      }
                      disabled={isLocked || calling !== null || v2?.isDrained}
                      className={ACTION_BTN_STYLE}
                    >
                      <Zap className="w-3.5 h-3.5" /> withdraw()
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 3 && (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-[#141824] border border-slate-800 space-y-2">
                  <span className="text-xs font-bold text-indigo-300 font-mono">
                    function unlockEmergency(uint256 securityKey) external payable
                  </span>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      placeholder="uint256 securityKey"
                      value={securityKeyInput}
                      onChange={(e) => setSecurityKeyInput(e.target.value)}
                      disabled={isLocked}
                      className="flex-1 px-3 py-2 bg-black/50 border border-slate-700 rounded-xl text-xs text-white font-mono outline-none focus:border-indigo-500"
                    />
                    <button
                      onClick={() => handleAction(3, "unlockEmergency", { securityKey: securityKeyInput })}
                      disabled={isLocked || calling !== null || v3?.isDrained}
                      className={ACTION_BTN_STYLE}
                    >
                      <Zap className="w-3.5 h-3.5" /> unlockEmergency()
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 4 && (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-[#141824] border border-slate-800 space-y-2">
                  <span className="text-xs font-bold text-indigo-300 font-mono">
                    function submitPassphrase(string memory phrase) external
                  </span>
                  <div className="flex items-center gap-3">
                    <input
                      type="text"
                      placeholder="string phrase"
                      value={passphraseInput}
                      onChange={(e) => setPassphraseInput(e.target.value)}
                      disabled={isLocked}
                      className="flex-1 px-3 py-2 bg-black/50 border border-slate-700 rounded-xl text-xs text-white font-mono outline-none focus:border-indigo-500"
                    />
                    <button
                      onClick={() => handleAction(4, "submitPassphrase", { phrase: passphraseInput })}
                      disabled={isLocked || calling !== null}
                      className={ACTION_BTN_STYLE}
                    >
                      <KeyRound className="w-3.5 h-3.5" /> submitPassphrase()
                    </button>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#141824] border border-slate-800 flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <span className="text-xs font-bold text-indigo-300 font-mono">
                      function drain() external
                    </span>
                  </div>
                  <button
                    onClick={() => handleAction(4, "drain")}
                    disabled={isLocked || calling !== null || v4?.isDrained}
                    className={ACTION_BTN_STYLE}
                  >
                    <Zap className="w-3.5 h-3.5" /> drain()
                  </button>
                </div>
              </div>
            )}

            {activeTab === 5 && (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-[#141824] border border-slate-800 flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <span className="text-xs font-bold text-indigo-300 font-mono">
                      function registerVoter() external
                    </span>
                  </div>
                  <button
                    onClick={() => handleAction(5, "registerVoter")}
                    disabled={isLocked || calling !== null}
                    className={ACTION_BTN_STYLE}
                  >
                    <Shield className="w-3.5 h-3.5" /> registerVoter()
                  </button>
                </div>

                <div className="p-3.5 rounded-xl bg-[#141824] border border-slate-800 flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <span className="text-xs font-bold text-indigo-300 font-mono">
                      function castVote() external
                    </span>
                  </div>
                  <button
                    onClick={() => handleAction(5, "castVote")}
                    disabled={isLocked || calling !== null}
                    className={ACTION_BTN_STYLE}
                  >
                    <Users2 className="w-3.5 h-3.5" /> castVote()
                  </button>
                </div>

                <div className="p-3.5 rounded-xl bg-[#141824] border border-slate-800 flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <span className="text-xs font-bold text-indigo-300 font-mono">
                      function releaseBounty() external
                    </span>
                  </div>
                  <button
                    onClick={() => handleAction(5, "releaseBounty")}
                    disabled={isLocked || calling !== null || v5?.isDrained}
                    className={ACTION_BTN_STYLE}
                  >
                    <Zap className="w-3.5 h-3.5" /> releaseBounty()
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
                    className={`leading-relaxed ${log.type === "success"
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
