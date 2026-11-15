"use client";

import React, { useState } from "react";
import {
  Search,
  Check,
  CheckCircle2,
  Hash,
  Wallet,
  FileCode2,
  Copy,
  ShieldAlert,
  ArrowDownLeft,
  ArrowUpRight,
  Eye,
  ExternalLink,
  Clock,
  Sparkles,
  ChevronRight,
  Filter,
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
  const [hexDecoded, setHexDecoded] = useState<boolean>(true); // default to decoded UTF-8 for better UX
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [txFilter, setTxFilter] = useState<"ALL" | "IN" | "OUT">("ALL");

  // Breadcrumbs/history of visited addresses
  const [historyTrail, setHistoryTrail] = useState<string[]>([
    "0x1111979b0c609A5a8C6734125b0451C2e591DA3b",
  ]);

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

  const navigateToAddress = (addr: string) => {
    setCurrentAddress(addr);
    setSelectedTx(null);
    setHistoryTrail((prev) => (prev.includes(addr) ? prev : [...prev, addr]));
  };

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

    // Check if matching ENS name
    if (query.toLowerCase() === "moriarty.eth") {
      navigateToAddress("0x3333f286810aBc029A844B1c2D3e9811C8763333");
      return;
    }

    // Check if matching address
    const matchedAddr = Object.keys(FORENSICS_ADDRESSES).find(
      (addr) => addr.toLowerCase() === query.toLowerCase()
    );
    if (matchedAddr) {
      navigateToAddress(matchedAddr);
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

  const allRelatedTxs = FORENSICS_TRANSACTIONS.filter(
    (tx) =>
      tx.from.toLowerCase() === currentAddress.toLowerCase() ||
      tx.to.toLowerCase() === currentAddress.toLowerCase()
  );

  const filteredTxs = allRelatedTxs.filter((tx) => {
    if (txFilter === "IN") return tx.to.toLowerCase() === currentAddress.toLowerCase();
    if (txFilter === "OUT") return tx.from.toLowerCase() === currentAddress.toLowerCase();
    return true;
  });

  const getAddressLabel = (addr: string) => {
    return FORENSICS_ADDRESSES[addr]?.label || addr;
  };

  const getMethodBadgeStyle = (method: string) => {
    if (method.includes("drain")) {
      return "bg-rose-950/80 text-rose-300 border-rose-500/50";
    }
    if (method.includes("Mixer")) {
      return "bg-purple-950/80 text-purple-300 border-purple-500/50";
    }
    if (method.includes("Cut")) {
      return "bg-indigo-950/80 text-indigo-300 border-indigo-500/50";
    }
    return "bg-sky-950/80 text-sky-300 border-sky-500/50";
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 font-mono animate-fadeIn text-sm md:text-base">
      {/* Header Banner */}
      <div className="p-5 md:p-6 rounded-2xl bg-[#0e121d] border border-slate-700/80 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-xs px-3 py-1 rounded-full bg-sky-950 text-sky-300 border border-sky-500/40 font-bold uppercase tracking-wider">
              Round 02
            </span>
            <h1 className="text-2xl font-bold text-white tracking-wide">ON-CHAIN FORENSICS</h1>
          </div>
          <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
            Trace the 1,000,000 CLUB token heist across the Genesis Explorer ledger and complete the 5 checkpoints.
          </p>
        </div>

        {/* Quick Suspect Jump Buttons */}
        <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-black/50 border border-slate-800 text-xs">
          <span className="text-slate-400 font-semibold flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Key Suspects:
          </span>
          <button
            onClick={() => navigateToAddress("0x1111979b0c609A5a8C6734125b0451C2e591DA3b")}
            className="px-2.5 py-1 rounded-lg bg-sky-950/60 hover:bg-sky-900/60 text-sky-300 border border-sky-500/30 transition-colors font-bold"
          >
            Victim Vault
          </button>
          <button
            onClick={() => navigateToAddress("0xdeadBEEF8928372b6471448b11162491aD46dEAd")}
            className="px-2.5 py-1 rounded-lg bg-rose-950/60 hover:bg-rose-900/60 text-rose-300 border border-rose-500/30 transition-colors font-bold"
          >
            Hacker Main
          </button>
          <button
            onClick={() => navigateToAddress("0x77776a9117b2b73010b91e7041f0212dbd1c7777")}
            className="px-2.5 py-1 rounded-lg bg-purple-950/60 hover:bg-purple-900/60 text-purple-300 border border-purple-500/30 transition-colors font-bold"
          >
            Tornado Mixer
          </button>
          <button
            onClick={() => navigateToAddress("0x8888c39e240a1b244793fdf6c63a76bbd5068888")}
            className="px-2.5 py-1 rounded-lg bg-indigo-950/60 hover:bg-indigo-900/60 text-indigo-300 border border-indigo-500/30 transition-colors font-bold"
          >
            Accomplice
          </button>
        </div>
      </div>

      {/* Main Split Grid: 70% Block Explorer Canvas + 30% Checkpoints Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 70%: Block Explorer */}
        <div className="lg:col-span-8 space-y-5">
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Address (0x...), Tx Hash, or ENS (e.g. moriarty.eth)..."
                className="w-full pl-11 pr-4 py-3 bg-[#0e121d] border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 font-mono focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 outline-none transition-all"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-3 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-sm font-bold transition-all shadow-glowSky"
            >
              Search
            </button>
          </form>

          {/* Breadcrumb Trail of Visited Addresses */}
          <div className="flex items-center gap-1.5 text-xs text-slate-400 px-2 py-2 bg-black/40 border border-slate-800 rounded-xl overflow-x-auto">
            <span className="text-slate-500 font-semibold px-1">Trail:</span>
            {historyTrail.map((addr, index) => {
              const label = FORENSICS_ADDRESSES[addr]?.label?.split(" ")[0] || addr.substring(0, 8);
              const isActive = addr.toLowerCase() === currentAddress.toLowerCase();
              return (
                <React.Fragment key={addr + index}>
                  {index > 0 && <ChevronRight className="w-3.5 h-3.5 text-slate-600 flex-shrink-0" />}
                  <button
                    onClick={() => navigateToAddress(addr)}
                    className={`px-2 py-1 rounded-lg transition-all flex items-center gap-1 flex-shrink-0 ${
                      isActive
                        ? "bg-sky-600 text-white font-bold"
                        : "bg-[#141824] text-slate-300 hover:text-white hover:bg-slate-800"
                    }`}
                  >
                    <span>{label}</span>
                  </button>
                </React.Fragment>
              );
            })}
          </div>

          {/* Address Overview Card */}
          <div className="p-5 md:p-6 rounded-2xl bg-[#0e121d] border border-slate-700/80 shadow-lg space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-950/80 border border-sky-500/40 flex items-center justify-center text-sky-400 flex-shrink-0 mt-0.5">
                  <Wallet className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base md:text-lg font-bold text-white">
                      {addressData.label}
                    </h3>
                    {addressData.tag && (
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-sky-950 text-sky-300 border border-sky-500/40 font-semibold">
                        {addressData.tag}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs md:text-sm text-slate-400 mt-1 font-mono">
                    <span className="break-all">{addressData.address}</span>
                    <button
                      onClick={() => handleCopy(addressData.address)}
                      className="p-1 hover:text-white transition-colors"
                      title="Copy Address"
                    >
                      {copiedText === addressData.address ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <span className="text-xs px-2.5 py-1 rounded-lg bg-black/50 border border-slate-800 text-slate-300">
                {addressData.isContract ? "Smart Contract" : "EOA Wallet"}
              </span>
            </div>

            {/* Balances Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl bg-black/50 border border-slate-800/80">
                <span className="text-xs text-slate-400 block font-sans">ETH Balance</span>
                <span className="text-base font-bold text-white font-mono mt-0.5 block">
                  {addressData.ethBalance}
                </span>
              </div>

              {Object.entries(addressData.tokens).map(([symbol, amt]) => (
                <div key={symbol} className="p-3.5 rounded-xl bg-black/50 border border-slate-800/80">
                  <span className="text-xs text-slate-400 block font-sans">{symbol} Balance</span>
                  <span className="text-base font-bold text-sky-400 font-mono mt-0.5 block truncate">
                    {amt} {symbol}
                  </span>
                </div>
              ))}
            </div>

            {addressData.notes && (
              <div className="text-xs md:text-sm text-slate-300 bg-black/40 p-3 rounded-xl border border-slate-800 leading-relaxed">
                <strong className="text-sky-400 font-sans">Registry Intel: </strong>
                {addressData.notes}
              </div>
            )}
          </div>

          {/* User-Friendly Transaction History Section */}
          <div className="rounded-2xl bg-[#0e121d] border border-slate-700/80 overflow-hidden shadow-xl">
            {/* Table Control Header */}
            <div className="px-5 py-4 bg-[#141824] border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Hash className="w-4 h-4 text-sky-400" />
                <span className="font-bold text-white text-sm md:text-base">
                  TRANSACTION HISTORY ({allRelatedTxs.length})
                </span>
              </div>

              {/* Filter Pills */}
              <div className="flex items-center gap-1 bg-black/60 p-1 rounded-xl border border-slate-700 text-xs">
                <button
                  onClick={() => setTxFilter("ALL")}
                  className={`px-3 py-1 rounded-lg font-bold transition-all ${
                    txFilter === "ALL"
                      ? "bg-sky-600 text-white shadow-glowSky"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  All ({allRelatedTxs.length})
                </button>
                <button
                  onClick={() => setTxFilter("IN")}
                  className={`px-3 py-1 rounded-lg font-bold transition-all flex items-center gap-1 ${
                    txFilter === "IN"
                      ? "bg-emerald-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <ArrowDownLeft className="w-3.5 h-3.5" /> IN
                </button>
                <button
                  onClick={() => setTxFilter("OUT")}
                  className={`px-3 py-1 rounded-lg font-bold transition-all flex items-center gap-1 ${
                    txFilter === "OUT"
                      ? "bg-amber-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <ArrowUpRight className="w-3.5 h-3.5" /> OUT
                </button>
              </div>
            </div>

            {/* Transaction Cards List */}
            <div className="divide-y divide-slate-800">
              {filteredTxs.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-sm">
                  No {txFilter !== "ALL" ? txFilter : ""} transactions found for this address.
                </div>
              ) : (
                filteredTxs.map((tx) => {
                  const isIncoming = tx.to.toLowerCase() === currentAddress.toLowerCase();
                  const counterpartyAddr = isIncoming ? tx.from : tx.to;
                  const counterpartyLabel = getAddressLabel(counterpartyAddr);
                  const hasCalldata = tx.inputDataHex && tx.inputDataHex !== "0x";

                  return (
                    <div
                      key={tx.hash}
                      className="p-4 md:p-5 hover:bg-white/[0.02] transition-colors flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                    >
                      {/* Left: Direction + Hash + Method + Counterparty */}
                      <div className="space-y-2 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          {/* Direction Badge */}
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-bold flex items-center gap-1 border ${
                              isIncoming
                                ? "bg-emerald-950/80 text-emerald-300 border-emerald-500/40"
                                : "bg-amber-950/80 text-amber-300 border-amber-500/40"
                            }`}
                          >
                            {isIncoming ? (
                              <>
                                <ArrowDownLeft className="w-3.5 h-3.5" /> INCOMING
                              </>
                            ) : (
                              <>
                                <ArrowUpRight className="w-3.5 h-3.5" /> OUTGOING
                              </>
                            )}
                          </span>

                          {/* Method Badge */}
                          <span
                            className={`px-2.5 py-0.5 rounded-md text-xs font-bold border ${getMethodBadgeStyle(
                              tx.method
                            )}`}
                          >
                            {tx.method.split("(")[0]}()
                          </span>

                          {/* Calldata / Memo Tag */}
                          {hasCalldata && (
                            <span className="px-2 py-0.5 rounded-md bg-amber-950/50 text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center gap-1">
                              <FileCode2 className="w-3 h-3 text-amber-400" /> Calldata Attached
                            </span>
                          )}

                          <span className="text-xs text-slate-500 flex items-center gap-1 ml-auto">
                            <Clock className="w-3 h-3" /> {tx.timestamp}
                          </span>
                        </div>

                        {/* Tx Hash */}
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <span>Tx:</span>
                          <span className="text-sky-400 font-mono font-bold truncate max-w-xs md:max-w-md">
                            {tx.hash}
                          </span>
                          <button
                            onClick={() => handleCopy(tx.hash)}
                            className="p-0.5 hover:text-white"
                            title="Copy Tx Hash"
                          >
                            {copiedText === tx.hash ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>

                        {/* Counterparty Link */}
                        <div className="text-xs md:text-sm text-slate-300 flex items-center gap-1.5 flex-wrap">
                          <span className="text-slate-400 font-sans">
                            {isIncoming ? "From Sender:" : "To Recipient:"}
                          </span>
                          <button
                            onClick={() => navigateToAddress(counterpartyAddr)}
                            className="font-bold text-sky-400 hover:text-sky-300 hover:underline flex items-center gap-1"
                          >
                            <span>{counterpartyLabel}</span>
                            <ExternalLink className="w-3 h-3 opacity-70" />
                          </button>
                          <span className="text-slate-500 font-mono text-xs">
                            ({counterpartyAddr.substring(0, 6)}...{counterpartyAddr.slice(-4)})
                          </span>
                        </div>
                      </div>

                      {/* Right: Amount & Inspect Button */}
                      <div className="flex md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-slate-800">
                        <div className="text-left md:text-right">
                          <span className="text-xs text-slate-400 block font-sans">Asset Value</span>
                          <span className="text-sm md:text-base font-bold text-white font-mono">
                            {tx.tokenAmount || tx.value}
                          </span>
                        </div>

                        <button
                          onClick={() => setSelectedTx(tx)}
                          className="px-4 py-2 rounded-xl bg-sky-600/20 hover:bg-sky-600 text-sky-300 hover:text-white border border-sky-500/40 text-xs md:text-sm font-bold flex items-center gap-1.5 transition-all shadow-glowSky"
                        >
                          <Eye className="w-4 h-4" /> Inspect Calldata
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right 30%: Forensics Checkpoints Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-5 rounded-2xl bg-[#0e121d] border border-slate-700/80 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-sky-400" /> FORENSIC CHECKPOINTS
              </span>
              <span className="text-sm font-bold text-amber-400 font-mono px-2.5 py-1 rounded-lg bg-amber-950/50 border border-amber-500/30">
                {team.scores.r2} / 1,000 PTS
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Answer the 5 investigative questions. Each solved checkpoint instantly awards{" "}
              <strong className="text-amber-400">+200 Points</strong> (max 3 attempts).
            </p>

            {/* List of 5 Checkpoints */}
            <div className="space-y-4">
              {FORENSICS_CHECKPOINTS.map((cp) => {
                const state = (checkpointsState as Record<string, any>)[cp.id] || {
                  solved: false,
                  attempts: 0,
                  maxAttempts: 3,
                };
                const fb = feedback[cp.id];

                return (
                  <div
                    key={cp.id}
                    className={`p-4 rounded-xl border transition-all ${
                      state.solved
                        ? "bg-emerald-950/20 border-emerald-500/50 shadow-glowEmerald"
                        : state.attempts >= state.maxAttempts
                        ? "bg-rose-950/20 border-rose-500/50"
                        : "bg-black/50 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-2">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        {cp.title}
                      </span>
                      <span className="text-xs font-bold text-amber-400">+{cp.points} Pts</span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed mb-3">{cp.prompt}</p>

                    {/* Hint */}
                    {cp.hint && !state.solved && (
                      <p className="text-xs text-slate-400 italic mb-3 bg-[#141824] p-2 rounded-lg border border-slate-800">
                        💡 {cp.hint}
                      </p>
                    )}

                    {state.solved ? (
                      <div className="p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        <span>Solved! +{cp.points} Points Awarded</span>
                      </div>
                    ) : state.attempts >= state.maxAttempts ? (
                      <div className="p-2.5 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-300 text-xs font-bold">
                        Maximum attempts (3/3) reached. Locked.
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
                            disabled={isLocked || submitting === cp.id}
                            className="flex-1 px-3 py-2 bg-black border border-slate-700 rounded-xl text-xs text-white font-mono outline-none focus:border-sky-500"
                          />
                          <button
                            onClick={() => handleVerifyCheckpoint(cp.id)}
                            disabled={isLocked || submitting === cp.id || !answers[cp.id]?.trim()}
                            className="px-3.5 py-2 bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1 shadow-glowSky"
                          >
                            Verify
                          </button>
                        </div>

                        <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                          <span>
                            Attempts: {state.attempts} / {state.maxAttempts}
                          </span>
                        </div>

                        {fb && (
                          <div
                            className={`p-2 rounded-lg text-xs font-medium ${
                              fb.isError
                                ? "bg-rose-950/40 text-rose-300 border border-rose-500/30"
                                : "bg-emerald-950/40 text-emerald-300 border border-emerald-500/30"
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

      {/* Modern Calldata & Transaction Detail Modal */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-3xl bg-[#0e121d] border border-sky-500/50 rounded-2xl shadow-glowSky overflow-hidden flex flex-col max-h-[85vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-[#141824] border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <Hash className="w-5 h-5 text-sky-400" />
                <div>
                  <h3 className="text-base font-bold text-white">TRANSACTION DETAILS</h3>
                  <span className="text-xs text-slate-400 font-mono">
                    Block #{selectedTx.blockNumber} &bull; {selectedTx.timestamp}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedTx(null)}
                className="text-slate-400 hover:text-white text-xs font-bold px-3 py-1.5 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors"
              >
                Close (ESC)
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 overflow-y-auto text-sm">
              {/* Metadata Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-black/50 border border-slate-800 space-y-1">
                  <span className="text-xs text-slate-400 block font-sans">Transaction Hash:</span>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-white font-mono text-xs break-all">{selectedTx.hash}</span>
                    <button
                      onClick={() => handleCopy(selectedTx.hash)}
                      className="p-1 hover:text-white text-slate-400 flex-shrink-0"
                    >
                      {copiedText === selectedTx.hash ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-black/50 border border-slate-800 space-y-1">
                  <span className="text-xs text-slate-400 block font-sans">Method Executed:</span>
                  <span className="text-amber-300 font-bold font-mono text-sm block">
                    {selectedTx.method}
                  </span>
                </div>

                {/* Sender */}
                <div className="p-3.5 rounded-xl bg-black/50 border border-slate-800 space-y-1">
                  <span className="text-xs text-slate-400 block font-sans">Sender (From):</span>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-indigo-300 block">
                        {getAddressLabel(selectedTx.from)}
                      </span>
                      <span className="text-xs text-slate-400 font-mono break-all">
                        {selectedTx.from}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        navigateToAddress(selectedTx.from);
                        setSelectedTx(null);
                      }}
                      className="px-2 py-1 bg-indigo-950 hover:bg-indigo-900 border border-indigo-500/30 rounded text-xs text-indigo-300 font-bold flex-shrink-0"
                    >
                      Jump
                    </button>
                  </div>
                </div>

                {/* Recipient */}
                <div className="p-3.5 rounded-xl bg-black/50 border border-slate-800 space-y-1">
                  <span className="text-xs text-slate-400 block font-sans">Recipient (To):</span>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-sky-300 block">
                        {getAddressLabel(selectedTx.to)}
                      </span>
                      <span className="text-xs text-slate-400 font-mono break-all">
                        {selectedTx.to}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        navigateToAddress(selectedTx.to);
                        setSelectedTx(null);
                      }}
                      className="px-2 py-1 bg-sky-950 hover:bg-sky-900 border border-sky-500/30 rounded text-xs text-sky-300 font-bold flex-shrink-0"
                    >
                      Jump
                    </button>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-black/50 border border-slate-800 space-y-1">
                  <span className="text-xs text-slate-400 block font-sans">Transferred Assets:</span>
                  <span className="text-white font-bold font-mono text-base block">
                    {selectedTx.tokenAmount || selectedTx.value}
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-black/50 border border-slate-800 space-y-1">
                  <span className="text-xs text-slate-400 block font-sans">Gas Specs:</span>
                  <span className="text-slate-300 font-mono text-xs block">
                    {selectedTx.gasUsed.toLocaleString()} units @ {selectedTx.gasPrice}
                  </span>
                </div>
              </div>

              {/* Input Data / Calldata Section */}
              <div className="p-4 rounded-xl bg-black/70 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-amber-400 flex items-center gap-2">
                    <FileCode2 className="w-4 h-4 text-amber-400" /> INPUT DATA / CALLDATA
                  </span>

                  {/* Hex vs Decoded Toggle */}
                  <div className="flex items-center gap-1 bg-[#141824] p-1 rounded-xl border border-slate-700 text-xs">
                    <button
                      onClick={() => setHexDecoded(true)}
                      className={`px-3 py-1 rounded-lg font-bold transition-all ${
                        hexDecoded
                          ? "bg-sky-600 text-white shadow-glowSky"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      Decoded UTF-8 Text
                    </button>
                    <button
                      onClick={() => setHexDecoded(false)}
                      className={`px-3 py-1 rounded-lg font-bold transition-all ${
                        !hexDecoded
                          ? "bg-amber-600 text-white shadow-glowAmber"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      Raw Hex Bytes
                    </button>
                  </div>
                </div>

                {/* Display Value with 1-Click Copy */}
                <div className="p-4 rounded-xl bg-black border border-slate-800 font-mono">
                  {hexDecoded ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Decoded UTF-8 Plaintext:</span>
                        <button
                          onClick={() => handleCopy(selectedTx.inputDataDecoded)}
                          className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1 font-bold"
                        >
                          {copiedText === selectedTx.inputDataDecoded ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" /> Copy String
                            </>
                          )}
                        </button>
                      </div>
                      <div className="p-3 rounded-lg bg-sky-950/30 border border-sky-500/30 text-sky-300 font-bold text-base md:text-lg tracking-widest break-all select-all">
                        {selectedTx.inputDataDecoded}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Raw Hex Byte Stream:</span>
                        <button
                          onClick={() => handleCopy(selectedTx.inputDataHex)}
                          className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 font-bold"
                        >
                          {copiedText === selectedTx.inputDataHex ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" /> Copy Hex
                            </>
                          )}
                        </button>
                      </div>
                      <div className="p-3 rounded-lg bg-amber-950/20 border border-amber-500/30 text-amber-300 text-xs md:text-sm break-all font-mono select-all">
                        {selectedTx.inputDataHex}
                      </div>
                    </div>
                  )}
                </div>

                {selectedTx.memo && (
                  <div className="text-xs text-slate-300 italic bg-[#141824] p-3 rounded-xl border border-slate-800">
                    <strong className="text-sky-400 font-sans not-italic">Ledger Analyst Note: </strong>
                    {selectedTx.memo}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
