const BASE = "http://localhost:3000";

async function testAll() {
  console.log("=== Testing The Genesis Games APIs ===");

  // 0. Verify Contest Password Protection
  const badLoginRes = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamName: "HackerOne", password: "wrong_password" }),
  });
  if (badLoginRes.status !== 401) {
    throw new Error(`FAIL: Login without valid contest password was not rejected with 401, got ${badLoginRes.status}`);
  }
  console.log("0. Contest Password Protection: Verified invalid password correctly rejected.");

  // 1. Participant Login with Contest Password
  const loginRes = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamName: "ChallengerPro", password: "genesis@1704" }),
  });
  const loginData = await loginRes.json();
  if (!loginRes.ok) throw new Error(`Login failed: ${JSON.stringify(loginData)}`);
  const teamId = loginData.team.id;
  console.log("1. Participant Login: Logged in as ChallengerPro (ID:", teamId, ")");

  // 2. Round 1: Vault 1 (updateSecurity 126 + withdraw) -> +200 pts
  await fetch(`${BASE}/api/round1/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamId, vault: 1, action: "updateSecurity", params: { authCode: 126 } }),
  });
  const v1Res = await fetch(`${BASE}/api/round1/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamId, vault: 1, action: "withdraw" }),
  });
  const v1Data = await v1Res.json();
  console.log("2. Round 1 Vault 1 Exploit:", v1Data.message);

  // 3. Round 1: Vault 2 (setLimit 1000 + withdraw 1000) -> +200 pts
  await fetch(`${BASE}/api/round1/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamId, vault: 2, action: "setLimit", params: { newLimit: 1000 } }),
  });
  const v2Res = await fetch(`${BASE}/api/round1/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamId, vault: 2, action: "withdraw", params: { amount: 1000 } }),
  });
  const v2Data = await v2Res.json();
  console.log("3. Round 1 Vault 2 Exploit:", v2Data.message);

  // 4. Round 1: Vault 3 (unlockEmergency 6539 with gasPrice 42) -> +200 pts
  const v3Res = await fetch(`${BASE}/api/round1/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamId, vault: 3, action: "unlockEmergency", gasPrice: 42, params: { enteredPin: 6539 } }),
  });
  const v3Data = await v3Res.json();
  console.log("4. Round 1 Vault 3 Exploit:", v3Data.message);

  // 5. Round 1: Vault 4 (unlockVault "SATOSHI" + drainFunds) -> +200 pts
  await fetch(`${BASE}/api/round1/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamId, vault: 4, action: "unlockVault", params: { secretPassphrase: "SATOSHI" } }),
  });
  const v4Res = await fetch(`${BASE}/api/round1/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamId, vault: 4, action: "drainFunds" }),
  });
  const v4Data = await v4Res.json();
  console.log("5. Round 1 Vault 4 Exploit:", v4Data.message);

  // 6. Round 1: Vault 5 (registerVoter + 3x castVote + releaseBounty) -> +200 pts
  await fetch(`${BASE}/api/round1/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamId, vault: 5, action: "registerVoter" }),
  });
  await fetch(`${BASE}/api/round1/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamId, vault: 5, action: "castVote" }),
  });
  await fetch(`${BASE}/api/round1/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamId, vault: 5, action: "castVote" }),
  });
  await fetch(`${BASE}/api/round1/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamId, vault: 5, action: "castVote" }),
  });
  const v5Res = await fetch(`${BASE}/api/round1/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamId, vault: 5, action: "releaseBounty" }),
  });
  const v5Data = await v5Res.json();
  console.log("6. Round 1 Vault 5 Exploit:", v5Data.message);

  // 6.5. Test Round 2 (Forensics Ledger & Checkpoints)
  console.log("=== Testing Round 2 (On-Chain Forensics Investigation) ===");
  const r2Answers = [
    { id: "c1", ans: "0x1111979b0c609A5a8C6734125b0451C2e591DA3b" },
    { id: "c2", ans: "ZERO_DAY_BREACH" },
    { id: "c3", ans: "0x77776a9117b2b73010b91e7041f0212dbd1c7777" },
    { id: "c4", ans: "0x8888c39e240a1b244793fdf6c63a76bbd5068888" },
    { id: "c5", ans: "moriarty.eth" },
  ];

  for (const item of r2Answers) {
    const cpRes = await fetch(`${BASE}/api/round2/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ teamId, checkpointId: item.id, answer: item.ans }),
    });
    const cpData = await cpRes.json();
    if (!cpData.correct) {
      throw new Error(`Round 2 ${item.id} verification failed: ${JSON.stringify(cpData)}`);
    }
    console.log(`  Round 2 ${item.id} [${item.ans}] verified: +200 pts`);
  }

  // Also test account name answers on a second team
  const tAltRes = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamName: "AccountNameTester", password: "genesis@1704" }),
  });
  const tAltData = await tAltRes.json();
  const altTeamId = tAltData.team.id;
  const altAnswers = [
    { id: "c1", ans: "Victim" },
    { id: "c2", ans: "ZERO_DAY_BREACH" },
    { id: "c3", ans: "Account 3" },
    { id: "c4", ans: "Account 4" },
    { id: "c5", ans: "moriarty.eth" },
  ];
  for (const item of altAnswers) {
    const cpRes = await fetch(`${BASE}/api/round2/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ teamId: altTeamId, checkpointId: item.id, answer: item.ans }),
    });
    const cpData = await cpRes.json();
    if (!cpData.correct) {
      throw new Error(`Round 2 ${item.id} alt answer [${item.ans}] failed: ${JSON.stringify(cpData)}`);
    }
    console.log(`  Round 2 ${item.id} [${item.ans}] (Account Name) verified: +200 pts`);
  }

  // 7. Test Round 3 (4 contracts: 2 safe, 2 unsafe - shuffled)
  console.log("=== Testing Round 3 (The Honeypot Casino with 4 contracts - Shuffled) ===");
  // Team 1 allocates 250 in Safe Pool 2 (pool_2) and 250 in Safe Pool 4 (pool_4)
  const allocRes = await fetch(`${BASE}/api/round3/allocate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      teamId,
      allocations: {
        pool_1: 0,
        pool_2: 250,
        pool_3: 0,
        pool_4: 250,
      },
    }),
  });
  const allocData = await allocRes.json();
  console.log("7. ChallengerPro Round 3 Allocation:", allocData.message);

  // Team 2 logs in and allocates into unsafe contract to test penalty
  const t2Res = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamName: "RiskSeeker", password: "genesis@1704" }),
  });
  const t2Data = await t2Res.json();
  const t2Id = t2Data.team.id;
  // RiskSeeker puts 250 in Safe (pool_2) and 250 in Unsafe Honeypot (pool_1)
  await fetch(`${BASE}/api/round3/allocate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      teamId: t2Id,
      allocations: {
        pool_1: 250,
        pool_2: 250,
        pool_3: 0,
        pool_4: 0,
      },
    }),
  });
  console.log("8. RiskSeeker allocated 250 safe (pool_2) + 250 unsafe honeypot (pool_1).");

  // Admin settles Round 3
  const settleRes = await fetch(`${BASE}/api/admin/settle`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "settle_r3" }),
  });
  const settleData = await settleRes.json();
  console.log("9. Admin Settled Round 3:", settleData.message);

  // Verify total scores on leaderboard
  const stRes = await fetch(`${BASE}/api/state`);
  const stData = await stRes.json();
  const cTeam = stData.leaderboard.find((t) => t.id === teamId);
  const rTeam = stData.leaderboard.find((t) => t.id === t2Id);

  console.log("ChallengerPro R1:", cTeam.scores.r1, "R3 (All Safe):", cTeam.scores.r3, "Total:", cTeam.scores.total);
  console.log("RiskSeeker R3 (Safe - Unsafe Penalty):", rTeam.scores.r3, "(Expected: 500 gross - 250 penalty = 250 pts)");

  if (cTeam.scores.r3 === 1000 && rTeam.scores.r3 === 250) {
    console.log("=== Round 3 Penalty and Scoring Mechanism Successfully Verified! ===");
  } else {
    throw new Error(`Unexpected R3 scores: ChallengerPro=${cTeam.scores.r3}, RiskSeeker=${rTeam.scores.r3}`);
  }

  // 10. Test Round 4 Locking and Admin Settlement
  console.log("=== Testing Round 4 (Block Builder Royale Locking & Admin Settle) ===");

  // Admin advances to Round 4 Puzzle 1 and unlocks submissions
  await fetch(`${BASE}/api/admin/round`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ currentRound: "ROUND_4_PUZZLE_1", isLocked: false }),
  });

  // Team locks Puzzle 1 sequence
  const r4p1Res = await fetch(`${BASE}/api/round4/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      teamId,
      puzzle: 1,
      slots: ["tx_4", "tx_3", "tx_5"],
    }),
  });
  const r4p1Data = await r4p1Res.json();
  if (!r4p1Res.ok) throw new Error(`Round 4 P1 submit failed: ${JSON.stringify(r4p1Data)}`);
  console.log("10. ChallengerPro locked Puzzle 1:", r4p1Data.message);

  // Check that response does NOT expose simulation or award score before admin settles
  if (r4p1Data.simulation !== undefined || r4p1Data.team?.round4?.puzzle1?.score > 0) {
    throw new Error("FAIL: Round 4 exposed simulation or scores immediately upon submission!");
  }
  console.log("  Verified: Score is 0 and simulation results are NOT revealed upon locking.");

  // Test anti-cheat: Attempt to clear / change slots and re-submit Puzzle 1
  const reSubmitRes = await fetch(`${BASE}/api/round4/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      teamId,
      puzzle: 1,
      slots: ["tx_1", "tx_2", "tx_3"],
    }),
  });
  if (reSubmitRes.status !== 400) {
    throw new Error(`FAIL: Re-submission should be rejected with 400, got ${reSubmitRes.status}`);
  }
  const reSubmitData = await reSubmitRes.json();
  console.log("11. Re-submission properly blocked:", reSubmitData.error);

  // Team locks Puzzle 2 sequence
  const r4p2Res = await fetch(`${BASE}/api/round4/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      teamId,
      puzzle: 2,
      slots: ["p2_tx1", "p2_tx3", "p2_tx2", "p2_tx6"],
    }),
  });
  const r4p2Data = await r4p2Res.json();
  if (!r4p2Res.ok) throw new Error(`Round 4 P2 submit failed: ${JSON.stringify(r4p2Data)}`);
  console.log("12. ChallengerPro locked Puzzle 2:", r4p2Data.message);

  // Verify before settlement: round4 scores on team are still 0
  const midStateRes = await fetch(`${BASE}/api/state?teamId=${teamId}`);
  const midStateData = await midStateRes.json();
  const preGradeTeam = midStateData.currentTeam;
  console.log("  Pre-grading Team R4 score:", preGradeTeam.scores.r4, "(Expected: 0)");
  if (preGradeTeam.scores.r4 !== 0) {
    throw new Error("FAIL: R4 score was awarded before admin grading!");
  }

  // Admin triggers settlement: End Round 4 & Grade
  const settleR4Res = await fetch(`${BASE}/api/admin/settle`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "settle_r4" }),
  });
  const settleR4Data = await settleR4Res.json();
  if (!settleR4Res.ok) throw new Error(`Admin settle R4 failed: ${JSON.stringify(settleR4Data)}`);
  console.log("13. Admin End Round 4 & Grade executed:", settleR4Data.message);

  // Verify post-settlement: Scores awarded, executionLogs populated, settled flags true
  const finalStateRes = await fetch(`${BASE}/api/state?teamId=${teamId}`);
  const finalStateData = await finalStateRes.json();
  const gradedTeam = finalStateData.currentTeam;
  console.log("  Post-grading Team R4 score:", gradedTeam.scores.r4, "Total score:", gradedTeam.scores.total);
  console.log("  Puzzle 1 Score:", gradedTeam.round4.puzzle1.score, "Logs:", gradedTeam.round4.puzzle1.executionLogs.length);
  console.log("  Puzzle 2 Score:", gradedTeam.round4.puzzle2.score, "Logs:", gradedTeam.round4.puzzle2.executionLogs.length);

  if (gradedTeam.scores.r4 <= 0 || !finalStateData.system.round4Puzzle1Settled || !finalStateData.system.round4Puzzle2Settled) {
    throw new Error("FAIL: Round 4 was not graded properly upon admin settlement!");
  }

  console.log("=== All Round 4 Locking, Anti-Cheat, and Admin Grading Verifications Passed! ===");
}

testAll().catch(console.error);
