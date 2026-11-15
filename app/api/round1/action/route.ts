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
      return NextResponse.json({ error: "Session expired or team not found. Please re-enter your name." }, { status: 404 });
    }

    // Defensive fallback initialization
    if (!team.round1.vault1) team.round1.vault1 = { balance: 50, owner: "0x000000000000000000000000000000000000dEaD", isDrained: false };
    if (!team.round1.vault2) team.round1.vault2 = { balance: 1000, withdrawalLimit: 100, isDrained: false };
    if (!team.round1.vault3) team.round1.vault3 = { balance: 500, isDrained: false, storageHashRevealed: false };
    if (!team.round1.vault4) team.round1.vault4 = { balance: 250, isUnlocked: false, isDrained: false };
    if (!team.round1.vault5) team.round1.vault5 = { balance: 500, votes: 0, quorum: 3, hasStake: false, isDrained: false };

    // Update gas price if provided
    if (typeof gasPriceGwei === "number") {
      team.round1.gasPriceGwei = gasPriceGwei;
    }

    const currentGasPrice = team.round1.gasPriceGwei ?? 20;
    const logs = team.round1.terminalLogs || [];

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

    // ==========================================
    // VAULT 1: VaultOne.sol (200 Pts)
    // ==========================================
    if (vault === 1) {
      const v1 = team.round1.vault1;

      if (action === "updateSecurity") {
        const authCode = Number(params?.authCode);
        const expectedCode = 42 * 3; // 126

        if (authCode !== expectedCode) {
          addLog(`[TX REVERT] updateSecurity(${authCode}): Verification failed: Invalid auth code.`, "error");
          saveDatabase(db);
          return NextResponse.json({ success: false, error: "Execution Reverted: Invalid auth code", team }, { status: 400 });
        }

        v1.owner = team.walletAddress;
        addLog(`[TX SUCCESS] updateSecurity(${authCode}) verified! Contract owner updated to ${team.walletAddress}.`, "success");
        saveDatabase(db);
        return NextResponse.json({ success: true, team, message: "Security authorization confirmed. Owner updated." });
      }

      if (action === "withdraw") {
        if (!v1.owner || v1.owner.toLowerCase() !== team.walletAddress.toLowerCase()) {
          addLog(`[TX REVERT] withdraw(): require(msg.sender == owner) failed! Unauthorized caller.`, "error");
          saveDatabase(db);
          return NextResponse.json({ success: false, error: "Execution Reverted: Unauthorized", team }, { status: 400 });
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

        addLog(`[EXPLOIT SUCCESS] withdraw() drained 50 ETH! +200 Points awarded!`, "success");
        addActivity({
          teamName: team.name,
          action: "Solved Vault 1",
          pointsAdded: 200,
          round: "ROUND_1",
        });

        saveDatabase(db);
        return NextResponse.json({ success: true, team, pointsAwarded: 200, message: "Vault 1 drained! +200 points awarded." });
      }
    }

    // ==========================================
    // VAULT 2: VaultTwo.sol (200 Pts)
    // ==========================================
    if (vault === 2) {
      const v2 = team.round1.vault2;

      if (action === "setLimit") {
        const newLimit = Number(params?.newLimit);
        if (isNaN(newLimit) || newLimit < 0) {
          addLog(`[TX REVERT] setLimit(): Invalid parameter.`, "error");
          return NextResponse.json({ error: "Invalid limit" }, { status: 400 });
        }

        if (newLimit > 1000) {
          addLog(`[TX REVERT] setLimit(${newLimit}): require(newLimit <= 1000) failed!`, "error");
          return NextResponse.json({ error: "Execution Reverted: Limit cannot exceed 1000", team }, { status: 400 });
        }

        v2.withdrawalLimit = newLimit;
        addLog(`[TX SUCCESS] setLimit(${newLimit}) executed. withdrawalLimit set to ${newLimit}.`, "success");
        saveDatabase(db);
        return NextResponse.json({ success: true, team, message: `Withdrawal limit set to ${newLimit}` });
      }

      if (action === "withdraw") {
        const amount = Number(params?.amount);
        if (isNaN(amount) || amount <= 0) {
          addLog(`[TX REVERT] withdraw(): Invalid amount.`, "error");
          return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
        }

        if (amount > v2.withdrawalLimit) {
          addLog(`[TX REVERT] withdraw(${amount}): require(amount <= withdrawalLimit) failed! (Limit: ${v2.withdrawalLimit})`, "error");
          return NextResponse.json({ error: `Execution Reverted: Exceeds limit (${v2.withdrawalLimit})`, team }, { status: 400 });
        }

        if (v2.balance < amount) {
          addLog(`[TX REVERT] withdraw(${amount}): require(vaultBalance >= amount) failed! (Balance: ${v2.balance})`, "error");
          return NextResponse.json({ error: "Execution Reverted: Insufficient vault balance", team }, { status: 400 });
        }

        v2.balance -= amount;
        addLog(`[TX SUCCESS] withdraw(${amount}) executed. Remaining: ${v2.balance} tokens.`, "success");

        if (v2.balance === 0 && !v2.isDrained) {
          v2.isDrained = true;
          team.scores.r1 = Math.min(1000, team.scores.r1 + 200);
          recalculateTeamTotal(team);
          team.lastScoreTimestamp = Date.now();

          addLog(`[EXPLOIT SUCCESS] Vault 2 completely drained to 0! +200 Points awarded!`, "success");
          addActivity({
            teamName: team.name,
            action: "Solved Vault 2",
            pointsAdded: 200,
            round: "ROUND_1",
          });
        }

        saveDatabase(db);
        return NextResponse.json({
          success: true,
          team,
          isDrained: v2.isDrained,
          message: v2.isDrained ? "Vault 2 drained! +200 points awarded." : `Withdrew ${amount} tokens.`,
        });
      }
    }

    // ==========================================
    // VAULT 3: VaultThree.sol (200 Pts)
    // ==========================================
    if (vault === 3) {
      const v3 = team.round1.vault3;
      const expectedKey = 0x1337 ^ 0x0abc; // 6875

      if (action === "getStorageHash") {
        v3.storageHashRevealed = true;
        addLog(`[VIEW CALL] getStorageHash() returned: ${expectedKey}.`, "info");
        saveDatabase(db);
        return NextResponse.json({ success: true, result: expectedKey, team, message: `Storage hash: ${expectedKey}` });
      }

      if (action === "unlockEmergency") {
        const securityKey = Number(params?.securityKey);

        if (currentGasPrice !== 42) {
          addLog(`[TX REVERT] unlockEmergency(): Channel rejected: gas price mismatch (Received: ${currentGasPrice} Gwei).`, "error");
          return NextResponse.json(
            { error: `Execution Reverted: Channel rejected: gas price mismatch (Current: ${currentGasPrice} Gwei)`, team },
            { status: 400 }
          );
        }

        if (securityKey !== expectedKey) {
          addLog(`[TX REVERT] unlockEmergency(${securityKey}): Invalid security key.`, "error");
          return NextResponse.json({ error: "Execution Reverted: Invalid security key", team }, { status: 400 });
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

        addLog(`[EXPLOIT SUCCESS] unlockEmergency() executed! 500 ETH drained! +200 Points awarded!`, "success");
        addActivity({
          teamName: team.name,
          action: "Solved Vault 3",
          pointsAdded: 200,
          round: "ROUND_1",
        });

        saveDatabase(db);
        return NextResponse.json({ success: true, team, pointsAwarded: 200, message: "Emergency drain unlocked! +200 points awarded." });
      }
    }

    // ==========================================
    // VAULT 4: VaultFour.sol (200 Pts)
    // ==========================================
    if (vault === 4) {
      const v4 = team.round1.vault4;
      const targetPhrase = "genesis";

      if (action === "previewHash") {
        const input = (params?.input || "").toString().trim().toLowerCase();
        const hash = input === targetPhrase
          ? "0xae340798e98ec72093a61f5ff051f67f6264ffea4a56a6442ed53ba7d4c9d919"
          : `0x${Buffer.from(input).toString("hex").padEnd(64, "0").slice(0, 64)}`;
        addLog(`[VIEW CALL] previewHash("${input}") returned hash commitment.`, "info");
        return NextResponse.json({ success: true, hash, team, message: `Hash computed` });
      }

      if (action === "submitPassphrase") {
        const phrase = (params?.phrase || "").toString().trim().toLowerCase();

        if (phrase !== targetPhrase) {
          addLog(`[TX REVERT] submitPassphrase("${phrase}"): require(keccak256(phrase) == COMMITMENT) failed! Hash mismatch.`, "error");
          return NextResponse.json({ error: "Execution Reverted: Hash mismatch", team }, { status: 400 });
        }

        v4.isUnlocked = true;
        addLog(`[TX SUCCESS] submitPassphrase() verified! isUnlocked set to true.`, "success");
        saveDatabase(db);
        return NextResponse.json({ success: true, team, message: "Passphrase accepted. Vault unlocked." });
      }

      if (action === "drain") {
        if (!v4.isUnlocked) {
          addLog(`[TX REVERT] drain(): require(isUnlocked) failed! Vault remains locked.`, "error");
          return NextResponse.json({ error: "Execution Reverted: Locked", team }, { status: 400 });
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

        addLog(`[EXPLOIT SUCCESS] drain() executed! 250 ETH drained! +200 Points awarded!`, "success");
        addActivity({
          teamName: team.name,
          action: "Solved Vault 4",
          pointsAdded: 200,
          round: "ROUND_1",
        });

        saveDatabase(db);
        return NextResponse.json({ success: true, team, pointsAwarded: 200, message: "Vault 4 drained! +200 points awarded." });
      }
    }

    // ==========================================
    // VAULT 5: VaultFive.sol (200 Pts)
    // ==========================================
    if (vault === 5) {
      const v5 = team.round1.vault5;

      if (action === "registerVoter") {
        v5.hasStake = true;
        addLog(`[TX SUCCESS] registerVoter() executed. Voter stake recorded for ${team.walletAddress}.`, "success");
        saveDatabase(db);
        return NextResponse.json({ success: true, team, message: "Voter registered with stake." });
      }

      if (action === "castVote") {
        if (!v5.hasStake) {
          addLog(`[TX REVERT] castVote(): require(stake[msg.sender] > 0) failed! No stake.`, "error");
          return NextResponse.json({ error: "Execution Reverted: No voter stake registered", team }, { status: 400 });
        }

        v5.votes += 1;
        addLog(`[TX SUCCESS] castVote() accepted. Total votes recorded: ${v5.votes}/${v5.quorum}.`, "success");
        saveDatabase(db);
        return NextResponse.json({ success: true, team, message: `Vote recorded (${v5.votes}/${v5.quorum})` });
      }

      if (action === "releaseBounty") {
        if (v5.votes < v5.quorum) {
          addLog(`[TX REVERT] releaseBounty(): require(votes >= quorum) failed! (${v5.votes}/${v5.quorum} votes)`, "error");
          return NextResponse.json({ error: `Execution Reverted: Quorum not reached (${v5.votes}/${v5.quorum})`, team }, { status: 400 });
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

        addLog(`[EXPLOIT SUCCESS] releaseBounty() executed! 500 ETH drained! +200 Points awarded!`, "success");
        addActivity({
          teamName: team.name,
          action: "Solved Vault 5",
          pointsAdded: 200,
          round: "ROUND_1",
        });

        saveDatabase(db);
        return NextResponse.json({ success: true, team, pointsAwarded: 200, message: "Bounty released! +200 points awarded." });
      }
    }

    return NextResponse.json({ error: "Invalid vault action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Execution failed" }, { status: 500 });
  }
}
