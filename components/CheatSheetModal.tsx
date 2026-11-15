"use client";

import React from "react";
import { X, BookOpen, AlertTriangle, ShieldCheck, Terminal, Cpu } from "lucide-react";

interface CheatSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CheatSheetModal({ isOpen, onClose }: CheatSheetModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-[#0e121d] border border-indigo-500/50 rounded-2xl shadow-glowIndigo overflow-hidden flex flex-col font-mono text-sm md:text-base">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#141824] border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-950/80 border border-indigo-500/40 rounded-xl text-indigo-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base md:text-lg font-bold text-white tracking-wider flex items-center gap-2">
                SOLIDITY REFERENCE CHEAT SHEET
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-500/30">
                  v0.8.20
                </span>
              </h2>
              <p className="text-xs md:text-sm text-slate-400">Core concepts for The Genesis Games smart contract auditing</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-sm md:text-base text-slate-300">
          {/* Concept 1: require() & Execution Revert */}
          <div className="p-4 md:p-5 bg-[#141824] border border-slate-800 rounded-xl space-y-2">
            <h3 className="text-sm md:text-base font-bold text-indigo-300 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-400" />
              1. `require(condition, &quot;error message&quot;)`
            </h3>
            <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
              Validates inputs or preconditions. If the condition evaluates to <code className="text-rose-400">false</code>, the transaction immediately reverts, cancelling all state changes and consuming gas.
            </p>
            <div className="bg-black/70 p-3.5 rounded-lg border border-slate-800 text-xs md:text-sm text-emerald-400 font-mono">
              <p><span className="text-sky-400">require</span>(msg.sender == admin, <span className="text-amber-300">&quot;Not admin&quot;</span>);</p>
              <p className="text-slate-500 mt-1">// If caller is NOT admin, transaction reverts and state is unchanged.</p>
            </div>
          </div>

          {/* Concept 2: msg.sender vs tx.origin */}
          <div className="p-4 md:p-5 bg-[#141824] border border-slate-800 rounded-xl space-y-2">
            <h3 className="text-sm md:text-base font-bold text-sky-300 flex items-center gap-2">
              <Terminal className="w-5 h-5 text-sky-400" />
              2. `msg.sender` vs `tx.origin`
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs md:text-sm">
              <div className="p-3.5 bg-black/50 rounded-lg border border-sky-900/40 space-y-1">
                <span className="font-bold text-sky-400 block text-sm">`msg.sender` (Immediate Caller)</span>
                <p className="text-slate-300 leading-relaxed">
                  The account or contract that directly called the current function. Changes with every internal hop or contract-to-contract call.
                </p>
              </div>
              <div className="p-3.5 bg-black/50 rounded-lg border border-rose-900/40 space-y-1">
                <span className="font-bold text-rose-400 block text-sm">`tx.origin` (Original Signer)</span>
                <p className="text-slate-300 leading-relaxed">
                  The human wallet (EOA) that signed the root transaction. Using <code className="text-rose-400">tx.origin</code> for authorization creates dangerous phishing/drainer vulnerabilities!
                </p>
              </div>
            </div>
          </div>

          {/* Concept 3: State Variables & Storage */}
          <div className="p-4 md:p-5 bg-[#141824] border border-slate-800 rounded-xl space-y-2">
            <h3 className="text-sm md:text-base font-bold text-amber-300 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-amber-400" />
              3. State Variables & Access Modifiers
            </h3>
            <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
              Variables declared at the contract level persist on blockchain storage. Their visibility determines who can call or inspect them:
            </p>
            <ul className="text-xs md:text-sm space-y-2 list-disc list-inside text-slate-300 leading-relaxed">
              <li><strong className="text-white">public:</strong> Automatically generates a getter function and allows external calls.</li>
              <li><strong className="text-white">private / internal:</strong> Only callable inside the contract, but <em>their storage values can still be read directly from the blockchain!</em></li>
              <li><strong className="text-white">Missing access modifier:</strong> Functions without <code className="text-rose-400">onlyOwner</code> can be invoked by ANY participant.</li>
            </ul>
          </div>

          {/* Concept 4: Integer Division Truncation */}
          <div className="p-4 md:p-5 bg-[#141824] border border-slate-800 rounded-xl space-y-2">
            <h3 className="text-sm md:text-base font-bold text-rose-300 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-400" />
              4. Integer Division Truncation (Solidity Math)
            </h3>
            <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
              Solidity does not support floating point or decimal numbers. All divisions truncate towards zero!
            </p>
            <div className="bg-black/70 p-3.5 rounded-lg border border-slate-800 text-xs md:text-sm text-rose-300 font-mono">
              <p><span className="text-slate-400">// If you stake 125 chips:</span></p>
              <p><span className="text-sky-400">uint256</span> reward = (125 / 1000) * 2000;</p>
              <p className="text-amber-400 mt-1">// 125 / 1000 truncates to 0 in integer math!</p>
              <p className="text-rose-400 font-bold">// reward = 0 * 2000 = 0!</p>
            </div>
          </div>

          {/* Concept 5: Hexadecimal Conversion */}
          <div className="p-4 md:p-5 bg-[#141824] border border-slate-800 rounded-xl space-y-2">
            <h3 className="text-sm md:text-base font-bold text-sky-300 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-sky-400" />
              5. Hexadecimal & UTF-8 Byte Conversion
            </h3>
            <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
              Ethereum represents addresses, calldata, and hashes in hexadecimal notation (prefixed with <code className="text-sky-400">0x</code>).
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs md:text-sm font-mono">
              <div className="p-3 bg-black/60 border border-slate-800 rounded-lg">
                <span className="text-slate-400 text-xs block">Hex 0x64 to Decimal:</span>
                <p className="text-indigo-400 font-bold mt-1">0x64 = (6 * 16) + 4 = 100 (100%)</p>
              </div>
              <div className="p-3 bg-black/60 border border-slate-800 rounded-lg">
                <span className="text-slate-400 text-xs block">Hex to UTF-8 ASCII:</span>
                <p className="text-sky-400 font-bold mt-1">0x5a45... = &quot;ZERO_DAY_BREACH&quot;</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#141824] border-t border-slate-800">
          <span className="text-xs md:text-sm text-slate-400">The Genesis Games Contest Manual</span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs md:text-sm font-bold transition-colors shadow-glowIndigo"
          >
            Close Reference
          </button>
        </div>
      </div>
    </div>
  );
}
