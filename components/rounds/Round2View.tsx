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
  ArrowRight,
  Eye,
  ExternalLink,
  Clock,
  Sparkles,
  Layers,
  ChevronRight,
  ArrowDownLeft,
  ArrowUpRight,
  ListFilter,
  Info,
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
  // Explorer view mode: "ALL" shows all incident transactions; "WALLET" shows filtered by selected wallet
  const [viewMode, setViewMode] = useState<"ALL" | "WALLET">("ALL");
  const [currentAddress, setCurrentAddress] = useState<string>("0x1111979b0c609A5a8C6734125b0451C2e591DA3b");
  const [selectedTx, setSelectedTx] = useState<ForensicsTx | null>(null);
  const [hexDecoded, setHexDecoded] = useState<boolean>(true);
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("" );
  const [highlightedTxHash, setHighlightedTxHash] = useState<string | null>(null);

  // Checkpoints state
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

  const handleSelectWallet = (addr: string) => {
    setCurrentAddress(addr);
    setViewMode("WALLET");
    setSelectedTx(null);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;

    // 1. Check if matching Tx Hash
    const foundTx = FORENSICS_TRANSACTIONS.find(
      (tx) => tx.hash.toLowerCase() === query.toLowerCase()
    );
    if (foundTx) {
      setSelectedTx(foundTx);
      return;
    }

    // 2. Check if matching ENS name
    if (query.toLowerCase() === "moriarty.eth") {
      handleSelectWallet("0x3333f286810aBc029A844B1c2D3e9811C8763333");
      return;
    }

    // 3. Check if matching address
    const matchedAddr = Object.keys(FORENSICS_ADDRESSES).find(
      (addr) => addr.toLowerCase() === query.toLowerCase()
    );
    if (matchedAddr) {
      handleSelectWallet(matchedAddr);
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

  // Determine which transactions to display
  const displayedTxs =
    viewMode === "ALL"
      ? FORENSICS_TRANSACTIONS
      : FORENSICS_TRANSACTIONS.filter(
          (tx) =>
            tx.from.toLowerCase() === currentAddress.toLowerCase() ||
            tx.to.toLowerCase() === currentAddress.toLowerCase()
        );

  const getAddressLabel = (addr: string) => {
    return FORENSICS_ADDRESSES[addr]?.label || addr;
  };

  const getMethodBadge = (method: string) => {
    if (method.includes("drain")) {
      return (
        <span className="px-2.5 py-1 rounded-lg bg-rose-950/80 text-rose-300 border border-rose-500/50 font-bold text-xs">
          drainTokens()
        </span>
      );
    }
    if (method.includes("Mixer")) {
      return (
        <span className="px-2.5 py-1 rounded-lg bg-purple-950/80 text-purple-300 border border-purple-500/50 font-bold text-xs">
          depositToMixer()
        </span>
      );
    }
    if (method.includes("Cut")) {
      return (
        <span className="px-2.5 py-1 rounded-lg bg-indigo-950/80 text-indigo-300 border border-indigo-500/50 font-bold text-xs">
          disburseCut()
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 rounded-lg bg-sky-950/80 text-sky-300 border border-sky-500/50 font-bold text-xs">
        transfer()
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 font-mono animate-fadeIn text-sm md:text-base">
      {/* Top Header Banner */}
      <div className="p-5 md:p-6 rounded-2xl bg-[#0e121d] border border-slate-700/80 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-xs px-3 py-1 rounded-full bg-sky-950 text-sky-300 border border-sky-500/40 font-bold uppercase tracking-wider">
              Round 02
            </span>
            <h1 className="text-2xl font-bold text-white tracking-wide">ON-CHAIN FORENSICS</h1>
          </div>
          <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
            Investigate the 1,000,000 CLUB token heist across the Genesis Explorer ledger and complete the 5 checkpoints.
          </p>
        </div>

        {/* Quick Jump Suspects Bar */}
        <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-black/60 border border-slate-800 text-xs">
          <span className="text-slate-400 font-bold flex items-center gap-1.5 px-1">
            <Sparkles className="w-4 h-4 text-amber-400" /> Jump to Wallet:
          </span>
          <button
            onClick={() => handleSelectWallet("0x1111979b0c609A5a8C6734125b0451C2e591DA3b")}
            className={`px-3 py-1.5 rounded-lg border font-bold transition-all ${
              viewMode === "WALLET" && currentAddress === "0x1111979b0c609A5a8C6734125b0451C2e591DA3b"
                ? "bg-sky-600 text-white border-sky-400 shadow-glowSky"
                : "bg-sky-950/60 hover:bg-sky-900/60 text-sky-300 border-sky-500/30"
            }`}
          >
            Victim Vault
          </button>
          <button
            onClick={() => handleSelectWallet("0xdeadBEEF8928372b6471448b11162491aD46dEAd")}
            className={`px-3 py-1.5 rounded-lg border font-bold transition-all ${
              viewMode === "WALLET" && currentAddress === "0xdeadBEEF8928372b6471448b11162491aD46dEAd"
                ? "bg-rose-600 text-white border-rose-400 shadow-glowRose"
                : "bg-rose-950/60 hover:bg-rose-900/60 text-rose-300 border-rose-500/30"
            }`}
          >
            Hacker Main
          </button>
          <button
            onClick={() => handleSelectWallet("0x77776a9117b2b73010b91e7041f0212dbd1c7777")}
            className={`px-3 py-1.5 rounded-lg border font-bold transition-all ${
              viewMode === "WALLET" && currentAddress === "0x77776a9117b2b73010b91e7041f0212dbd1c7777"
                ? "bg-purple-600 text-white border-purple-400 shadow-glowPurple"
                : "bg-purple-950/60 hover:bg-purple-900/60 text-purple-300 border-purple-500/30"
            }`}
          >
            Tornado Mixer
          </button>
          <button
            onClick={() => handleSelectWallet("0x8888c39e240a1b244793fdf6c63a76bbd5068888")}
            className={`px-3 py-1.5 rounded-lg border font-bold transition-all ${
              viewMode === "WALLET" && currentAddress === "0x8888c39e240a1b244793fdf6c63a76bbd5068888"
                ? "bg-indigo-600 text-white border-indigo-400 shadow-glowIndigo"
                : "bg-indigo-950/60 hover:bg-indigo-900/60 text-indigo-300 border-indigo-500/30"
            }`}
          >
            Accomplice
          </button>
          <button
            onClick={() => handleSelectWallet("0x3333f286810aBc029A844B1c2D3e9811C8763333")}
            className={`px-3 py-1.5 rounded-lg border font-bold transition-all ${
              viewMode === "WALLET" && currentAddress === "0x3333f286810aBc029A844B1c2D3e9811C8763333"
                ? "bg-emerald-600 text-white border-emerald-400 shadow-glowEmerald"
                : "bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border-emerald-500/30"
            }`}
          >
            moriarty.eth
          </button>
        </div>
      </div>

      {/* Visual Heist Incident Roadmap */}
      <div className="p-5 md:p-6 rounded-2xl bg-[#0e121d] border border-slate-700/80 shadow-lg space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-amber-400 flex items-center gap-2 uppercase tracking-wider">
            <Layers className="w-4 h-4 text-amber-400" /> Chronological Heist Flow Diagram (Click any step to inspect)
          </span>
          <span className="text-xs text-slate-400 font-mono">5 Major Incident Stages</span>
        </div>

        {/* Visual Stepper Roadmap */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          {/* Step 1 */}
          <div
            onClick={() => {
              setHighlightedTxHash("0xTx0001874628193847291028471029384719283746192837461928374619283746");
              setViewMode("ALL");
            }}
            className="p-3.5 rounded-xl bg-black/50 border border-slate-800 hover:border-emerald-500/50 cursor-pointer transition-all space-y-1.5"
          >
            <span className="text-[11px] font-bold text-emerald-400 block font-mono">STEP 1: GAS FUNDING</span>
            <div className="font-bold text-white text-xs truncate">moriarty.eth</div>
            <div className="text-emerald-300 text-xs font-mono font-bold">── 2.50 ETH ──▶</div>
            <div className="text-slate-300 text-xs truncate">Hacker Main</div>
          </div>

          {/* Step 2 */}
          <div
            onClick={() => {
              setHighlightedTxHash("0xTx9a4b1c8e7f223100dfac892716301bbac4910283c748261904a6217482910fa");
              setViewMode("ALL");
            }}
            className="p-3.5 rounded-xl bg-black/50 border border-slate-800 hover:border-rose-500/50 cursor-pointer transition-all space-y-1.5"
          >
            <span className="text-[11px] font-bold text-rose-400 block font-mono">STEP 2: THE HEIST</span>
            <div className="font-bold text-white text-xs truncate">Hacker Main</div>
            <div className="text-rose-400 text-xs font-mono font-bold">── Drains 1M CLUB ──▶</div>
            <div className="text-slate-300 text-xs truncate">Victim Vault</div>
          </div>

          {/* Step 3 */}
          <div
            onClick={() => {
              setHighlightedTxHash("0xTx1001aaccb12398471928374619283746192837461928374619283746192837aa");
              setViewMode("ALL");
            }}
            className="p-3.5 rounded-xl bg-black/50 border border-slate-800 hover:border-slate-500 cursor-pointer transition-all space-y-1.5"
          >
            <span className="text-[11px] font-bold text-slate-400 block font-mono">STEP 3: DECOY DUST</span>
            <div className="font-bold text-white text-xs truncate">Hacker Main</div>
            <div className="text-slate-400 text-xs font-mono font-bold">── 50,000 CLUB ──▶</div>
            <div className="text-slate-300 text-xs truncate">3 Decoy Wallets</div>
          </div>

          {/* Step 4 */}
          <div
            onClick={() => {
              setHighlightedTxHash("0xTx7777mix888839218293847291028374619283746192837461928374619283777");
              setViewMode("ALL");
            }}
            className="p-3.5 rounded-xl bg-black/50 border border-slate-800 hover:border-purple-500/50 cursor-pointer transition-all space-y-1.5"
          >
            <span className="text-[11px] font-bold text-purple-400 block font-mono">STEP 4: PRIVACY MIXER</span>
            <div className="font-bold text-white text-xs truncate">Hacker Main</div>
            <div className="text-purple-300 text-xs font-mono font-bold">── 950,000 CLUB ──▶</div>
            <div className="text-slate-300 text-xs truncate">Tornado Mixer</div>
          </div>

          {/* Step 5 */}
          <div
            onClick={() => {
              setHighlightedTxHash("0xTx8888split9999128374619283746192837461928374619283746192837461988");
              setViewMode("ALL");
            }}
            className="p-3.5 rounded-xl bg-black/50 border border-slate-800 hover:border-indigo-500/50 cursor-pointer transition-all space-y-1.5"
          >
            <span className="text-[11px] font-bold text-indigo-400 block font-mono">STEP 5: SYNDICATE CUT</span>
            <div className="font-bold text-white text-xs truncate">Tornado Mixer</div>
            <div className="text-indigo-300 text-xs font-mono font-bold">── 190,000 SHADOW ──▶</div>
            <div className="text-slate-300 text-xs truncate">Accomplice Wallet</div>
          </div>
        </div>
      </div>

      {/* Main Split Grid: 75% Block Explorer + 25% Checkpoints Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols): Explorer & Transaction Table */}
        <div className="lg:col-span-8 space-y-5">
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Address (0x...), Tx Hash, or ENS name (moriarty.eth)..."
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

          {/* Table Scope Selector Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-[#0e121d] border border-slate-700/80 rounded-2xl">
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setViewMode("ALL");
                  setHighlightedTxHash(null);
                }}
                className={`px-4 py-2 rounded-xl text-xs md:text-sm font-bold transition-all flex items-center gap-2 ${
                  viewMode === "ALL"
                    ? "bg-sky-600 text-white shadow-glowSky"
                    : "bg-[#141824] text-slate-400 hover:text-white"
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>🌐 All Heist Transactions (Complete Ledger)</span>
              </button>

              <button
                onClick={() => setViewMode("WALLET")}
                className={`px-4 py-2 rounded-xl text-xs md:text-sm font-bold transition-all flex items-center gap-2 ${
                  viewMode === "WALLET"
                    ? "bg-indigo-600 text-white shadow-glowIndigo"
                    : "bg-[#141824] text-slate-400 hover:text-white"
                }`}
              >
                <Wallet className="w-4 h-4" />
                <span>💼 Filtered by Wallet: {addressData.label.split(" ")[0]}</span>
              </button>
            </div>

            {viewMode === "WALLET" && (
              <button
                onClick={() => setViewMode("ALL")}
                className="text-xs text-sky-400 hover:underline font-bold"
              >
                &larr; Show All Transactions
              </button>
            )}
          </div>

          {/* Wallet Summary Card (Visible when in WALLET view mode) */}
          {viewMode === "WALLET" && (
            <div className="p-5 md:p-6 rounded-2xl bg-[#0e121d] border border-slate-700/80 shadow-lg space-y-4 animate-fadeIn">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-sky-950/80 border border-sky-500/40 flex items-center justify-center text-sky-400">
                    <Wallet className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base md:text-lg font-bold text-white flex items-center gap-2">
                      {addressData.label}
                      {addressData.tag && (
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-sky-950 text-sky-300 border border-sky-500/40">
                          {addressData.tag}
                        </span>
                      )}
                    </h3>
                    <div className="flex items-center gap-2 text-xs md:text-sm text-slate-400 mt-0.5 font-mono">
                      <span className="break-all">{addressData.address}</span>
                      <button
                        onClick={() => handleCopy(addressData.address)}
                        className="p-1 hover:text-white"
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

                <button
                  onClick={() => setViewMode("ALL")}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-colors"
                >
                  Clear Wallet Filter
                </button>
              </div>

              {/* Balances */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-black/50 border border-slate-800">
                  <span className="text-xs text-slate-400 block font-sans">ETH Balance</span>
                  <span className="text-base font-bold text-white font-mono mt-0.5 block">
                    {addressData.ethBalance}
                  </span>
                </div>

                {Object.entries(addressData.tokens).map(([symbol, amt]) => (
                  <div key={symbol} className="p-3 rounded-xl bg-black/50 border border-slate-800">
                    <span className="text-xs text-slate-400 block font-sans">{symbol} Balance</span>
                    <span className="text-base font-bold text-sky-400 font-mono mt-0.5 block truncate">
                      {amt} {symbol}
                    </span>
                  </div>
                ))}
              </div>

              {addressData.notes && (
                <div className="text-xs text-slate-300 bg-black/40 p-3 rounded-xl border border-slate-800">
                  <strong className="text-sky-400">Registry Intelligence: </strong>
                  {addressData.notes}
                </div>
              )}
            </div>
          )}

          {/* THE CRYSTAL CLEAR TRANSACTION TABLE */}
          <div className="rounded-2xl bg-[#0e121d] border border-slate-700/80 overflow-hidden shadow-2xl">
            {/* Table Header Scope Banner */}
            <div className="px-5 py-4 bg-[#141824] border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-sm md:text-base font-bold text-white flex items-center gap-2">
                  <Hash className="w-5 h-5 text-sky-400" />
                  {viewMode === "ALL"
                    ? "SHOWING: 🌐 ENTIRE HEIST INCIDENT LEDGER (All 7 On-Chain Transactions)"
                    : `SHOWING: 💼 WALLET TRANSACTIONS FOR ${addressData.label.toUpperCase()} (${displayedTxs.length})`}
                </span>
                <p className="text-xs text-slate-400 mt-0.5">
                  Every transaction shows who sent it (FROM), who received it (TO), and exactly HOW MUCH was transferred.
                </p>
              </div>

              <span className="text-xs text-slate-400 font-mono">
                Showing {displayedTxs.length} Transactions
              </span>
            </div>

            {/* True High-Contrast Data Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-black/60 text-xs uppercase text-slate-400 border-b border-slate-800 font-bold tracking-wider">
                  <tr>
                    <th className="py-3.5 px-4 w-24">Tx # & Time</th>
                    <th className="py-3.5 px-4">FROM (Sender)</th>
                    <th className="py-3.5 px-2 text-center w-12">Flow</th>
                    <th className="py-3.5 px-4">TO (Recipient)</th>
                    <th className="py-3.5 px-4 text-emerald-400">HOW MUCH (Amount)</th>
                    <th className="py-3.5 px-4">Method & Calldata</th>
                    <th className="py-3.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 font-mono text-sm">
                  {displayedTxs.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400 text-sm">
                        No transactions found for this wallet.
                      </td>
                    </tr>
                  ) : (
                    displayedTxs.map((tx, idx) => {
                      const isHighlighted = highlightedTxHash === tx.hash;
                      const fromLabel = getAddressLabel(tx.from);
                      const toLabel = getAddressLabel(tx.to);

                      return (
                        <tr
                          key={tx.hash}
                          className={`transition-colors ${
                            isHighlighted
                              ? "bg-amber-500/15 border-l-4 border-amber-400"
                              : "hover:bg-white/[0.03]"
                          }`}
                        >
                          {/* Col 1: Step # & Time */}
                          <td className="py-4 px-4 align-top">
                            <span className="font-bold text-white text-xs block font-mono">
                              Tx #{idx + 1}
                            </span>
                            <span className="text-[11px] text-slate-400 block mt-0.5 whitespace-nowrap">
                              {tx.timestamp}
                            </span>
                            <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-1">
                              <span>{tx.hash.substring(0, 8)}...</span>
                              <button
                                onClick={() => handleCopy(tx.hash)}
                                className="hover:text-white"
                                title="Copy Tx Hash"
                              >
                                {copiedText === tx.hash ? (
                                  <Check className="w-3 h-3 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                              </button>
                            </div>
                          </td>

                          {/* Col 2: FROM (Sender) */}
                          <td className="py-4 px-4 align-top">
                            <div className="space-y-1">
                              <span className="font-bold text-white text-sm block leading-snug">
                                {fromLabel}
                              </span>
                              <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
                                <span>
                                  {tx.from.substring(0, 6)}...{tx.from.slice(-4)}
                                </span>
                                <button
                                  onClick={() => handleCopy(tx.from)}
                                  className="hover:text-white text-slate-400"
                                  title="Copy Address"
                                >
                                  {copiedText === tx.from ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                                <button
                                  onClick={() => handleSelectWallet(tx.from)}
                                  className="text-[11px] px-1.5 py-0.5 rounded bg-[#141824] hover:bg-slate-700 text-sky-300 font-bold"
                                  title="Filter transactions by this wallet"
                                >
                                  Filter
                                </button>
                              </div>
                            </div>
                          </td>

                          {/* Col 3: Visual Flow Arrow */}
                          <td className="py-4 px-2 align-top text-center">
                            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-800 text-amber-400 text-xs font-bold mt-1">
                              ➔
                            </span>
                          </td>

                          {/* Col 4: TO (Recipient) */}
                          <td className="py-4 px-4 align-top">
                            <div className="space-y-1">
                              <span className="font-bold text-sky-300 text-sm block leading-snug">
                                {toLabel}
                              </span>
                              <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
                                <span>
                                  {tx.to.substring(0, 6)}...{tx.to.slice(-4)}
                                </span>
                                <button
                                  onClick={() => handleCopy(tx.to)}
                                  className="hover:text-white text-slate-400"
                                  title="Copy Address"
                                >
                                  {copiedText === tx.to ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                                <button
                                  onClick={() => handleSelectWallet(tx.to)}
                                  className="text-[11px] px-1.5 py-0.5 rounded bg-[#141824] hover:bg-slate-700 text-sky-300 font-bold"
                                  title="Filter transactions by this wallet"
                                >
                                  Filter
                                </button>
                              </div>
                            </div>
                          </td>

                          {/* Col 5: HOW MUCH (Amount Transferred) */}
                          <td className="py-4 px-4 align-top">
                            <div className="space-y-0.5">
                              <span className="text-base md:text-lg font-black text-emerald-400 font-mono block">
                                {tx.tokenAmount || tx.value}
                              </span>
                              <span className="text-[11px] text-slate-400 block font-sans">
                                Gas: {tx.gasPrice}
                              </span>
                            </div>
                          </td>

                          {/* Col 6: Method & Calldata Memo */}
                          <td className="py-4 px-4 align-top space-y-1.5">
                            <div>{getMethodBadge(tx.method)}</div>
                            {tx.inputDataDecoded && (
                              <div className="p-1.5 rounded-lg bg-black/60 border border-slate-800 text-xs text-amber-300 flex items-center justify-between gap-1.5">
                                <span className="truncate max-w-[150px]">
                                  &quot;{tx.inputDataDecoded}&quot;
                                </span>
                                <button
                                  onClick={() => handleCopy(tx.inputDataDecoded)}
                                  className="hover:text-white flex-shrink-0"
                                  title="Copy Decoded Memo"
                                >
                                  {copiedText === tx.inputDataDecoded ? (
                                    <Check className="w-3 h-3 text-emerald-400" />
                                  ) : (
                                    <Copy className="w-3 h-3" />
                                  )}
                                </button>
                              </div>
                            )}
                          </td>

                          {/* Col 7: Action */}
                          <td className="py-4 px-4 align-top text-right">
                            <button
                              onClick={() => setSelectedTx(tx)}
                              className="px-3 py-1.5 rounded-xl bg-sky-600/20 hover:bg-sky-600 text-sky-300 hover:text-white border border-sky-500/40 text-xs font-bold transition-all flex items-center gap-1.5 ml-auto shadow-glowSky"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Inspect</span>
                            </button>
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

        {/* Right Column (4 cols): Checkpoints Sidebar */}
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
              Use the table and flow diagram to trace the heist. Each solved checkpoint awards{" "}
              <strong className="text-amber-400">+200 Points</strong> (max 3 attempts).
            </p>

            {/* Checkpoints list */}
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
                  <span className="text-xs text-slate-400 block font-sans">Sender (FROM):</span>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-bold text-indigo-300 block">
                        {getAddressLabel(selectedTx.from)}
                      </span>
                      <span className="text-xs text-slate-400 font-mono break-all">
                        {selectedTx.from}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        handleSelectWallet(selectedTx.from);
                        setSelectedTx(null);
                      }}
                      className="px-2.5 py-1 bg-indigo-950 hover:bg-indigo-900 border border-indigo-500/30 rounded text-xs text-indigo-300 font-bold flex-shrink-0"
                    >
                      Filter Wallet
                    </button>
                  </div>
                </div>

                {/* Recipient */}
                <div className="p-3.5 rounded-xl bg-black/50 border border-slate-800 space-y-1">
                  <span className="text-xs text-slate-400 block font-sans">Recipient (TO):</span>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-bold text-sky-300 block">
                        {getAddressLabel(selectedTx.to)}
                      </span>
                      <span className="text-xs text-slate-400 font-mono break-all">
                        {selectedTx.to}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        handleSelectWallet(selectedTx.to);
                        setSelectedTx(null);
                      }}
                      className="px-2.5 py-1 bg-sky-950 hover:bg-sky-900 border border-sky-500/30 rounded text-xs text-sky-300 font-bold flex-shrink-0"
                    >
                      Filter Wallet
                    </button>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-black/50 border border-slate-800 space-y-1">
                  <span className="text-xs text-slate-400 block font-sans">Transferred Assets:</span>
                  <span className="text-emerald-400 font-black font-mono text-lg block">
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

              {/* Input Data Section */}
              <div className="p-4 rounded-xl bg-black/70 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-amber-400 flex items-center gap-2">
                    <FileCode2 className="w-4 h-4 text-amber-400" /> INPUT DATA / CALLED MEMO
                  </span>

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
                      <div className="p-3 rounded-lg bg-sky-950/30 border border-sky-500/30 text-sky-300 font-bold text-lg md:text-xl tracking-widest break-all select-all">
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
