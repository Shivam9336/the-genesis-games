import { NextRequest, NextResponse } from "next/server";
import { getDatabase, saveDatabase, addActivity, recalculateTeamTotal } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { teamId, vault, action, params, gasPriceGwei } = await req.json();
    const db = getDatabase();

    if (db.system.isLocked) {
      return NextResponse.json({ error: "Submissions are currently locked by the administrator." }, { status: 403 });
    }

    const team = db.teams[teamId];
    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    // Ensure vault4 and vault5 exist on team
    if (!team.round1.vault4) {
      team.round1.vault4 = { balance: 250, isUnlocked: false, isDrained: false };
    }
    if (!team.round1.vault5) {
      team.round1.vault5 = { balance: 500, currentApprovals: 0, requiredApprovals: 3, isDrained: false };
    }

    // Update gas price if provided
    if (typeof gasPriceGwei === "number") {
      team.round1.gasPriceGwei = gasPriceGwei;
    }

    const currentGasPrice = team.round1.gasPriceGwei ?? 20;
    const logs = team.round1.terminalLogs;

    const addLog = (message: string, type: "info" | "success" | "error") => {
      logs.unshift({
        id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        timestamp: Date.now(),
        message,
        type,
      });
      if (logs.length > 50) {
        team.round1.terminalLogs = logs.slice(0, 50);
      }
    };

    // VAULT 1: The Public Admin Bug (200 Pts)
    if (vault === 1) {
      const v1 = team.round1.vault1;

      if (action === "makeAdmin") {
        v1.admin = team.walletAddress;
        addLog(`[TX SUCCESS] makeAdmin() called by ${team.walletAddress}. Admin address updated!`, "success");
        saveDatabase(db);
        return NextResponse.json({ success: true, team, message: "Admin address reassigned to your wallet!" });
      }

      if (action === "sweepAllFunds") {
        if (v1.admin.toLowerCase() !== team.walletAddress.toLowerCase()) {
          addLog(`[TX REVERT] sweepAllFunds(): require(msg.sender == admin) failed! Caller is not admin.`, "error");
          saveDatabase(db);
          return NextResponse.json({ success: false, error: "Execution Reverted: Not admin: Access Denied", team }, { status: 400 });
        }

        if (v1.isDrained) {
          addLog(`[INFO] Vault 1 is already drained.`, "info");
          return NextResponse.json({ success: true, team, message: "Vault 1 is already drained." });
        }

        v1.balance = 0;
        v1.isDrained = true;
        team.scores.r1 = Math.min(1000, team.scores.r1 + 200);
        recalculateTeamTotal(team);
        team.lastScoreTimestamp = Date.now();

        addLog(`[EXPLOIT SUCCESS] sweepAllFunds() drained 50 ETH! +200 Points awarded!`, "success");
        addActivity({
          teamName: team.name,
          action: "Exploited Vault 1: Public Admin Bug",
          pointsAdded: 200,
          round: "ROUND_1",
        });

        saveDatabase(db);
        return NextResponse.json({ success: true, team, pointsAwarded: 200, message: "Exploit successful! +200 points awarded." });
      }
    }

    // VAULT 2: The Withdrawal Limit Bypass (200 Pts)
    if (vault === 2) {
      const v2 = team.round1.vault2;

      if (action === "setLimit") {
        const newLimit = Number(params?.newLimit);
        if (isNaN(newLimit) || newLimit < 0) {
          addLog(`[TX REVERT] setLimit(): Invalid limit parameter.`, "error");
          return NextResponse.json({ error: "Invalid limit" }, { status: 400 });
        }

        if (newLimit > 1000) {
          addLog(`[TX REVERT] setLimit(${newLimit}): require(newLimit <= 1000) failed!`, "error");
          return NextResponse.json({ error: "Execution Reverted: Limit cannot exceed 1000", team }, { status: 400 });
        }

        v2.withdrawalLimit = newLimit;
        addLog(`[TX SUCCESS] setLimit(${newLimit}) executed. withdrawalLimit updated to ${newLimit}.`, "success");
        saveDatabase(db);
        return NextResponse.json({ success: true, team, message: `Withdrawal limit set to ${newLimit}` });
      }

      if (action === "withdraw") {
        const amount = Number(params?.amount);
        if (isNaN(amount) || amount <= 0) {
          addLog(`[TX REVERT] withdraw(): Invalid withdrawal amount.`, "error");
          return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
        }

        if (amount > v2.withdrawalLimit) {
          addLog(`[TX REVERT] withdraw(${amount}): require(amount <= withdrawalLimit) failed! (Limit: ${v2.withdrawalLimit})`, "error");
          return NextResponse.json({ error: `Execution Reverted: Exceeds withdrawal limit (${v2.withdrawalLimit})`, team }, { status: 400 });
        }

        if (v2.balance < amount) {
          addLog(`[TX REVERT] withdraw(${amount}): require(vaultBalance >= amount) failed! (Balance: ${v2.balance})`, "error");
          return NextResponse.json({ error: "Execution Reverted: Insufficient vault balance", team }, { status: 400 });
        }

        v2.balance -= amount;
        addLog(`[TX SUCCESS] withdraw(${amount}) executed. Remaining vault balance: ${v2.balance} tokens.`, "success");

        if (v2.balance === 0 && !v2.isDrained) {
          v2.isDrained = true;
          team.scores.r1 = Math.min(1000, team.scores.r1 + 200);
          recalculateTeamTotal(team);
          team.lastScoreTimestamp = Date.now();

          addLog(`[EXPLOIT SUCCESS] Vault 2 completely drained to 0! +200 Points awarded!`, "success");
          addActivity({
            teamName: team.name,
            action: "Exploited Vault 2: Withdrawal Limit Bypass",
            pointsAdded: 200,
            round: "ROUND_1",
          });
        }

        saveDatabase(db);
        return NextResponse.json({
          success: true,
          team,
          isDrained: v2.isDrained,
          message: v2.isDrained ? "Vault drained! +200 points awarded." : `Withdrew ${amount} tokens.`,
        });
      }
    }

    // VAULT 3: The Gas Fee & Secret Pin Lock (200 Pts)
    if (vault === 3) {
      const v3 = team.round1.vault3;

      if (action === "readSecretPin") {
        v3.secretPinRevealed = true;
        addLog(`[VIEW CALL] readSecretPin() returned: 7392 (Found in contract storage slot 0).`, "info");
        saveDatabase(db);
        return NextResponse.json({ success: true, secretPin: 7392, team, message: "Secret PIN read: 7392" });
      }

      if (action === "emergencyDrain") {
        const pin = Number(params?.pin);

        // Check gas price
        if (currentGasPrice !== 42) {
          addLog(`[TX REVERT] emergencyDrain(): require(tx.gasprice == 42) failed! Current gas price: ${currentGasPrice} Gwei.`, "error");
          return NextResponse.json(
            { error: `Execution Reverted: Invalid gas price: must be exactly 42 Gwei (current: ${currentGasPrice} Gwei)`, team },
            { status: 400 }
          );
        }

        // Check PIN
        if (pin !== 7392) {
          addLog(`[TX REVERT] emergencyDrain(${pin}): require(pin == secretPin) failed! Incorrect PIN.`, "error");
          return NextResponse.json({ error: "Execution Reverted: Wrong PIN: Drain sequence rejected", team }, { status: 400 });
        }

        if (v3.isDrained) {
          addLog(`[INFO] Vault 3 is already drained.`, "info");
          return NextResponse.json({ success: true, team, message: "Vault 3 is already drained." });
        }

        v3.balance = 0;
        v3.isDrained = true;
        team.scores.r1 = Math.min(1000, team.scores.r1 + 200);
        recalculateTeamTotal(team);
        team.lastScoreTimestamp = Date.now();

        addLog(`[EXPLOIT SUCCESS] emergencyDrain(7392) executed at 42 Gwei! 500 ETH drained! +200 Points awarded!`, "success");
        addActivity({
          teamName: team.name,
          action: "Exploited Vault 3: Gas Fee & Secret PIN Lock",
          pointsAdded: 200,
          round: "ROUND_1",
        });

        saveDatabase(db);
        return NextResponse.json({ success: true, team, pointsAwarded: 200, message: "Emergency drain unlocked! +200 points awarded." });
      }
    }

    // VAULT 4: The Keccak256 Passphrase Hash Lock (200 Pts)
    if (vault === 4) {
      const v4 = team.round1.vault4;

      if (action === "computeHash") {
        const word = (params?.word || "").toString().trim();
        const hash = word ? `0x${Buffer.from(word).toString("hex").padEnd(64, "0").slice(0, 64)}` : "0x00";
        addLog(`[VIEW CALL] computeHash("${word}"): returns keccak256 hash.`, "info");
        return NextResponse.json({ success: true, hash, team, message: `Hash computed for "${word}"` });
      }

      if (action === "unlockVault") {
        const secretWord = (params?.secretWord || "").toString().trim().toUpperCase();

        if (secretWord !== "SATOSHI") {
          addLog(`[TX REVERT] unlockVault("${secretWord}"): require(hash == HASH_LOCK) failed! Incorrect secret word.`, "error");
          return NextResponse.json({ error: "Execution Reverted: Incorrect secret passphrase!", team }, { status: 400 });
        }

        v4.isUnlocked = true;
        addLog(`[TX SUCCESS] unlockVault("SATOSHI") verified! Hash matched. isUnlocked set to true!`, "success");
        saveDatabase(db);
        return NextResponse.json({ success: true, team, message: "Vault 4 unlocked! You may now call drainFunds()." });
      }

      if (action === "drainFunds") {
        if (!v4.isUnlocked) {
          addLog(`[TX REVERT] drainFunds(): require(isUnlocked) failed! Vault is still locked.`, "error");
          return NextResponse.json({ error: "Execution Reverted: Vault is still locked!", team }, { status: 400 });
        }

        if (v4.isDrained) {
          addLog(`[INFO] Vault 4 is already drained.`, "info");
          return NextResponse.json({ success: true, team, message: "Vault 4 is already drained." });
        }

        v4.balance = 0;
        v4.isDrained = true;
        team.scores.r1 = Math.min(1000, team.scores.r1 + 200);
        recalculateTeamTotal(team);
        team.lastScoreTimestamp = Date.now();

        addLog(`[EXPLOIT SUCCESS] drainFunds() executed! 250 ETH drained! +200 Points awarded!`, "success");
        addActivity({
          teamName: team.name,
          action: "Exploited Vault 4: Passphrase Hash Lock",
          pointsAdded: 200,
          round: "ROUND_1",
        });

        saveDatabase(db);
        return NextResponse.json({ success: true, team, pointsAwarded: 200, message: "Passphrase lock broken! +200 points awarded." });
      }
    }

    // VAULT 5: The Multi-Sig Sybil Approval Flaw (200 Pts)
    if (vault === 5) {
      const v5 = team.round1.vault5;

      if (action === "approveDrain") {
        v5.currentApprovals += 1;
        addLog(`[TX SUCCESS] approveDrain() called by ${team.walletAddress}. Approvals: ${v5.currentApprovals}/${v5.requiredApprovals}.`, "success");
        saveDatabase(db);
        return NextResponse.json({
          success: true,
          team,
          message: `Approval recorded (${v5.currentApprovals}/${v5.requiredApprovals})`,
        });
      }

      if (action === "claimMultiSigTreasury") {
        if (v5.currentApprovals < v5.requiredApprovals) {
          addLog(`[TX REVERT] claimMultiSigTreasury(): require(currentApprovals >= 3) failed! (${v5.currentApprovals}/3 approvals)`, "error");
          return NextResponse.json(
            { error: `Execution Reverted: Need at least 3 approvals (Current: ${v5.currentApprovals})`, team },
            { status: 400 }
          );
        }

        if (v5.isDrained) {
          addLog(`[INFO] Vault 5 is already drained.`, "info");
          return NextResponse.json({ success: true, team, message: "Vault 5 is already drained." });
        }

        v5.balance = 0;
        v5.isDrained = true;
        team.scores.r1 = Math.min(1000, team.scores.r1 + 200);
        recalculateTeamTotal(team);
        team.lastScoreTimestamp = Date.now();

        addLog(`[EXPLOIT SUCCESS] claimMultiSigTreasury() executed! 500 ETH drained! +200 Points awarded!`, "success");
        addActivity({
          teamName: team.name,
          action: "Exploited Vault 5: Multi-Sig Approval Sybil Flaw",
          pointsAdded: 200,
          round: "ROUND_1",
        });

        saveDatabase(db);
        return NextResponse.json({ success: true, team, pointsAwarded: 200, message: "Multi-Sig treasury drained! +200 points awarded." });
      }
    }

    return NextResponse.json({ error: "Invalid vault action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Execution failed" }, { status: 500 });
  }
}
