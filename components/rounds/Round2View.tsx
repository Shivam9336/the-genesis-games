"use client";

import React, { useState } from "react";
import {
  Search,
  Check,
  CheckCircle2,
  HelpCircle,
  Hash,
  Wallet,
  FileCode2,
  Copy,
  ShieldAlert,
} from "lucide-react";
import { Team } from "@/lib/types";
import {
  FORENSICS_ADDRESSES,
  FORENSICS_TRANSACTIONS,
  FORENSICS_CHECKPOINTS,
  ForensicsTx,
} from "@/lib/forensicsData";
import { playSound } from "@/lib/sound";

interface Round2ViewProps {
  team: Team;
  onRefreshTeam: () => void;
  isLocked?: boolean;
}

export default function Round2View({ team, onRefreshTeam, isLocked }: Round2ViewProps) {
  // Explorer state
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [currentAddress, setCurrentAddress] = useState<string>("0x1111979b0c609A5a8C6734125b0451C2e591DA3b");
  const [selectedTx, setSelectedTx] = useState<ForensicsTx | null>(null);
  const [hexDecoded, setHexDecoded] = useState<boolean>(false);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // Checkpoints inputs state
  const [answers, setAnswers] = useState<{ [key: string]: string }>({
    c1: "",
    c2: "",
    c3: "",
    c4: "",
    c5: "",
  });
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ [key: string]: { message: string; isError: boolean } }>({});

  const checkpointsState = team?.round2?.checkpoints || {};

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;

    // Check if matching tx
    const foundTx = FORENSICS_TRANSACTIONS.find(
      (tx) => tx.hash.toLowerCase() === query.toLowerCase()
    );
    if (foundTx) {
      setSelectedTx(foundTx);
      return;
    }

    // Check if matching address
    const matchedAddr = Object.keys(FORENSICS_ADDRESSES).find(
      (addr) => addr.toLowerCase() === query.toLowerCase()
    );
    if (matchedAddr) {
      setCurrentAddress(matchedAddr);
      setSelectedTx(null);
      return;
    }

    alert("Address or Tx Hash not found in simulated block explorer ledger.");
  };

  const handleVerifyCheckpoint = async (checkpointId: string) => {
    if (isLocked) return;
    const answer = answers[checkpointId];
    if (!answer) return;

    setSubmitting(checkpointId);
    playSound("click");

    try {
      const res = await fetch("/api/round2/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamId: team.id,
          checkpointId,
          answer,
        }),
      });

      const data = await res.json();
      if (res.ok && data.correct) {
        playSound("success");
        setFeedback((prev) => ({
          ...prev,
          [checkpointId]: { message: data.message, isError: false },
        }));
      } else {
        playSound("error");
        setFeedback((prev) => ({
          ...prev,
          [checkpointId]: { message: data.error || "Incorrect answer", isError: true },
        }));
      }
      onRefreshTeam();
    } catch (err: any) {
      playSound("error");
      setFeedback((prev) => ({
        ...prev,
        [checkpointId]: { message: "Network error", isError: true },
      }));
    } finally {
      setSubmitting(null);
    }
  };

  const addressData = FORENSICS_ADDRESSES[currentAddress] || {
    address: currentAddress,
    label: "External Account",
    ethBalance: "0.00 ETH",
    tokens: {},
    isContract: false,
  };

  const relatedTxs = FORENSICS_TRANSACTIONS.filter(
    (tx) =>
      tx.from.toLowerCase() === currentAddress.toLowerCase() ||
      tx.to.toLowerCase() === currentAddress.toLowerCase()
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6 font-mono animate-fadeIn">
      {/* Header Banner */}
      <div className="p-4 md:p-5 rounded-2xl bg-[#0e121d] border border-slate-700/70 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-sky-950 text-sky-300 border border-sky-500/40 font-bold uppercase tracking-wider">
              Round 02
            </span>
            <h1 className="text-xl font-bold text-white tracking-wide">ON-CHAIN FORENSICS</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Investigate the 1,000,000 CLUB token heist across the Genesis Explorer ledger.
          </p>
        </div>

        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-black/40 border border-slate-800 text-xs">
          <span className="text-slate-400">Starting Point:</span>
          <button
            onClick={() => {
              setCurrentAddress("0x1111979b0c609A5a8C6734125b0451C2e591DA3b");
              setSelectedTx(null);
            }}
            className="text-sky-400 hover:underline font-mono"
          >
            0x1111...VictimVault
          </button>
        </div>
      </div>

      {/* Main Split Grid: 70% Block Explorer (8 cols) + 30% Checkpoints Sidebar (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 70%: Block Explorer Canvas */}
        <div className="lg:col-span-8 space-y-4">
          {/* Explorer Search Bar */}
          <form onSubmit={handleSearch} className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Address (0x...) or Tx Hash (0xTx...)"
                className="w-full pl-10 pr-4 py-2.5 bg-[#0e121d] border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 font-mono focus:border-sky-500 outline-none transition-all"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold transition-all shadow-glowSky"
            >
              Search
            </button>
          </form>

          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-2 text-xs text-slate-400 px-1 overflow-x-auto">
            <span>Explorer</span>
            <span>&gt;</span>
            <button
              onClick={() => setSelectedTx(null)}
              className={`hover:text-sky-300 ${
                !selectedTx ? "text-sky-400 font-bold" : ""
              }`}
            >
              Address: {addressData.label}
            </button>
            {selectedTx && (
              <>
                <span>&gt;</span>
                <span className="text-amber-400 font-bold truncate max-w-xs">
                  Tx: {selectedTx.hash.substring(0, 14)}...
                </span>
              </>
            )}
          </div>

          {/* View Container: Either Tx Detail or Address Overview */}
          {selectedTx ? (
            /* Transaction Detail View */
            <div className="p-5 rounded-2xl bg-[#0e121d] border border-slate-700/70 shadow-lg space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Hash className="w-4 h-4 text-sky-400" />
                  <h3 className="text-sm font-bold text-white">TRANSACTION DETAILS</h3>
                </div>
                <button
                  onClick={() => setSelectedTx(null)}
                  className="text-xs text-sky-400 hover:underline"
                >
                  &larr; Back to Address
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-black/40 border border-slate-800 space-y-1">
                  <span className="text-slate-400 text-[11px]">Transaction Hash:</span>
                  <div className="flex items-center justify-between">
                    <span className="text-white font-mono break-all">{selectedTx.hash}</span>
                    <button
                      onClick={() => handleCopy(selectedTx.hash)}
                      className="p-1 text-slate-400 hover:text-white"
                    >
                      {copiedText === selectedTx.hash ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-black/40 border border-slate-800 space-y-1">
                  <span className="text-slate-400 text-[11px]">Method:</span>
                  <span className="text-sky-400 font-bold block">{selectedTx.method}</span>
                </div>

                <div className="p-3 rounded-xl bg-black/40 border border-slate-800 space-y-1">
                  <span className="text-slate-400 text-[11px]">From (Sender):</span>
                  <button
                    onClick={() => {
                      setCurrentAddress(selectedTx.from);
                      setSelectedTx(null);
                    }}
                    className="text-indigo-400 hover:underline font-mono block break-all text-left"
                  >
                    {selectedTx.from}
                  </button>
                </div>

                <div className="p-3 rounded-xl bg-black/40 border border-slate-800 space-y-1">
                  <span className="text-slate-400 text-[11px]">To (Recipient / Target):</span>
                  <button
                    onClick={() => {
                      setCurrentAddress(selectedTx.to);
                      setSelectedTx(null);
                    }}
                    className="text-sky-400 hover:underline font-mono block break-all text-left"
                  >
                    {selectedTx.to}
                  </button>
                </div>

                <div className="p-3 rounded-xl bg-black/40 border border-slate-800 space-y-1">
                  <span className="text-slate-400 text-[11px]">Value / Transferred Assets:</span>
                  <span className="text-white font-bold block">
                    {selectedTx.tokenAmount || selectedTx.value}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-black/40 border border-slate-800 space-y-1">
                  <span className="text-slate-400 text-[11px]">Gas Used & Price:</span>
                  <span className="text-slate-300 block">
                    {selectedTx.gasUsed.toLocaleString()} units @ {selectedTx.gasPrice}
                  </span>
                </div>
              </div>

              {/* Input Data / Memo Box with Raw Hex vs Decoded UTF-8 Toggle */}
              <div className="p-4 rounded-xl bg-black/70 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                    <FileCode2 className="w-4 h-4 text-amber-400" /> INPUT DATA / CALLED MEMO
                  </span>
                  <div className="flex items-center gap-1 bg-[#141824] p-1 rounded-lg border border-slate-700 text-xs">
                    <button
                      onClick={() => setHexDecoded(false)}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold transition-colors ${
                        !hexDecoded
                          ? "bg-amber-950/60 text-amber-300 border border-amber-500/40"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      Raw Hex
                    </button>
                    <button
                      onClick={() => setHexDecoded(true)}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold transition-colors ${
                        hexDecoded
                          ? "bg-sky-950/60 text-sky-300 border border-sky-500/40"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      Decoded UTF-8 Text
                    </button>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-black border border-slate-800 font-mono text-xs">
                  {hexDecoded ? (
                    <div className="space-y-1">
                      <span className="text-slate-500 text-[10px] block">Decoded ASCII/UTF-8 String:</span>
                      <span className="text-sky-300 font-bold text-sm tracking-widest break-all">
                        {selectedTx.inputDataDecoded}
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <span className="text-slate-500 text-[10px] block">Raw Calldata Hex Bytes:</span>
                      <span className="text-amber-300 break-all font-mono">
                        {selectedTx.inputDataHex}
                      </span>
                    </div>
                  )}
                </div>

                {selectedTx.memo && (
                  <p className="text-[11px] text-slate-400 italic">
                    Inspector Note: {selectedTx.memo}
                  </p>
                )}
              </div>
            </div>
          ) : (
            /* Address Overview View */
            <div className="space-y-4">
              {/* Address Header Card */}
              <div className="p-5 rounded-2xl bg-[#0e121d] border border-slate-700/70 shadow-lg space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <Wallet className="w-5 h-5 text-sky-400" />
                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        {addressData.label}
                        {addressData.tag && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-950/60 text-sky-300 border border-sky-500/30">
                            {addressData.tag}
                          </span>
                        )}
                      </h3>
                      <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-0.5 font-mono">
                        <span>{addressData.address}</span>
                        <button
                          onClick={() => handleCopy(addressData.address)}
                          className="text-slate-400 hover:text-white"
                        >
                          {copiedText === addressData.address ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <span className="text-xs text-slate-400">
                    {addressData.isContract ? "Smart Contract" : "EOA Wallet"}
                  </span>
                </div>

                {/* Balances */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-black/40 border border-slate-800">
                    <span className="text-slate-400 text-[11px] block">ETH Balance</span>
                    <span className="text-sm font-bold text-white font-mono">
                      {addressData.ethBalance}
                    </span>
                  </div>

                  {Object.entries(addressData.tokens).map(([symbol, amt]) => (
                    <div key={symbol} className="p-3 rounded-xl bg-black/40 border border-slate-800">
                      <span className="text-slate-400 text-[11px] block">{symbol} Balance</span>
                      <span className="text-sm font-bold text-sky-400 font-mono">
                        {amt} {symbol}
                      </span>
                    </div>
                  ))}
                </div>

                {addressData.notes && (
                  <p className="text-xs text-slate-400 bg-black/30 p-2.5 rounded-xl border border-slate-800">
                    <strong>Ledger Registry Note:</strong> {addressData.notes}
                  </p>
                )}
              </div>

              {/* Transactions Table */}
              <div className="rounded-2xl bg-[#0e121d] border border-slate-700/70 overflow-hidden shadow-lg">
                <div className="px-4 py-3 bg-[#141824] border-b border-slate-800 flex items-center justify-between text-xs">
                  <span className="font-bold text-white">TRANSACTION HISTORY ({relatedTxs.length})</span>
                  <span className="text-slate-400">Click row to inspect calldata</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-black/30 text-[11px] uppercase text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="py-2.5 px-3">Tx Hash</th>
                        <th className="py-2.5 px-3">Method</th>
                        <th className="py-2.5 px-3">From</th>
                        <th className="py-2.5 px-3">To</th>
                        <th className="py-2.5 px-3">Amount</th>
                        <th className="py-2.5 px-3 text-right">Age</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 font-mono">
                      {relatedTxs.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-6 text-center text-slate-500">
                            No transactions recorded for this address.
                          </td>
                        </tr>
                      ) : (
                        relatedTxs.map((tx) => {
                          const isFromThis =
                            tx.from.toLowerCase() === currentAddress.toLowerCase();
                          return (
                            <tr
                              key={tx.hash}
                              onClick={() => setSelectedTx(tx)}
                              className="hover:bg-white/[0.03] cursor-pointer transition-colors"
                            >
                              <td className="py-2.5 px-3 text-sky-400 hover:underline font-bold">
                                {tx.hash.substring(0, 10)}...
                              </td>
                              <td className="py-2.5 px-3 text-amber-300">
                                {tx.method.split("(")[0]}
                              </td>
                              <td className="py-2.5 px-3">
                                <span
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setCurrentAddress(tx.from);
                                  }}
                                  className={`hover:underline ${
                                    isFromThis ? "text-slate-400" : "text-sky-400"
                                  }`}
                                >
                                  {tx.from.substring(0, 8)}...
                                </span>
                              </td>
                              <td className="py-2.5 px-3">
                                <span
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setCurrentAddress(tx.to);
                                  }}
                                  className={`hover:underline ${
                                    !isFromThis ? "text-slate-400" : "text-indigo-400"
                                  }`}
                                >
                                  {tx.to.substring(0, 8)}...
                                </span>
                              </td>
                              <td className="py-2.5 px-3 font-bold text-white">
                                {tx.tokenAmount || tx.value}
                              </td>
                              <td className="py-2.5 px-3 text-right text-slate-400 text-[10px]">
                                {tx.timestamp}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right 30%: Forensics Submission Sidebar (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-[#0e121d] border border-slate-700/70 shadow-lg space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-sky-400" /> INVESTIGATION CHECKPOINTS
              </span>
              <span className="text-xs font-bold text-amber-400 font-mono">
                {team.scores.r2} / 1,000 PTS
              </span>
            </div>

            <p className="text-[11px] text-slate-400">
              5 forensic checkpoints worth <strong className="text-amber-400">200 Pts</strong> each. Maximum 3 attempts per checkpoint.
            </p>

            {/* Checkpoints list */}
            <div className="space-y-3">
              {FORENSICS_CHECKPOINTS.map((cp) => {
                const state = checkpointsState?.[cp.id as "c1" | "c2" | "c3" | "c4" | "c5"] || { solved: false, attempts: 0, maxAttempts: 3 };
                const attemptsLeft = Math.max(0, (state.maxAttempts ?? 3) - (state.attempts ?? 0));
                const fb = feedback[cp.id];

                return (
                  <div
                    key={cp.id}
                    className={`p-3.5 rounded-xl border space-y-2.5 transition-all ${
                      state.solved
                        ? "bg-emerald-950/20 border-emerald-500/40"
                        : attemptsLeft === 0
                        ? "bg-rose-950/20 border-rose-500/40"
                        : "bg-[#141824] border-slate-800"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        {state.solved ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        ) : (
                          <span className="w-2 h-2 rounded-full bg-sky-400" />
                        )}
                        {cp.title}
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                          state.solved
                            ? "bg-emerald-950 text-emerald-300 border border-emerald-500/30"
                            : "bg-slate-800 text-slate-300"
                        }`}
                      >
                        +{cp.points} PTS
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-300 leading-relaxed">{cp.prompt}</p>

                    <p className="text-[10px] text-slate-400 italic flex items-center gap-1">
                      <HelpCircle className="w-3 h-3 text-sky-400" /> Hint: {cp.hint}
                    </p>

                    {state.solved ? (
                      <div className="p-2 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-xs text-emerald-300 font-bold flex items-center justify-between">
                        <span>SOLVED & CREDITED</span>
                        <span>+200 PTS</span>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder={cp.placeholder}
                            value={answers[cp.id] || ""}
                            onChange={(e) =>
                              setAnswers((prev) => ({ ...prev, [cp.id]: e.target.value }))
                            }
                            disabled={isLocked || attemptsLeft === 0 || state.solved}
                            className="flex-1 px-3 py-1.5 bg-black/50 border border-slate-700 rounded-lg text-xs text-white font-mono outline-none focus:border-sky-500"
                          />
                          <button
                            onClick={() => handleVerifyCheckpoint(cp.id)}
                            disabled={
                              isLocked ||
                              attemptsLeft === 0 ||
                              submitting !== null ||
                              !answers[cp.id]
                            }
                            className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-bold transition-all disabled:opacity-40"
                          >
                            Verify
                          </button>
                        </div>

                        <div className="flex items-center justify-between text-[10px] text-slate-400">
                          <span>
                            Attempts Left:{" "}
                            <strong
                              className={
                                attemptsLeft === 1 ? "text-rose-400" : "text-white"
                              }
                            >
                              {attemptsLeft} / {state.maxAttempts}
                            </strong>
                          </span>
                        </div>

                        {fb && (
                          <div
                            className={`p-2 rounded-lg text-[11px] ${
                              fb.isError
                                ? "bg-rose-950/40 border border-rose-800/40 text-rose-300"
                                : "bg-emerald-950/40 border border-emerald-800/40 text-emerald-300"
                            }`}
                          >
                            {fb.message}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
