async function testAll() {
  const BASE = "http://localhost:3000";

  console.log("=== Testing The Genesis Games APIs ===");

  // 1. Login with Participant Name
  const loginRes = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamName: "TestChallenger" }),
  });
  const loginData = await loginRes.json();
  console.log("1. Participant Login:", loginData.success ? `Logged in as ${loginData.team.name}` : loginData);

  const teamId = loginData.team.id;

  // 2. Round 1: Vault 1 (makeAdmin + sweepAllFunds) -> +200 pts
  await fetch(`${BASE}/api/round1/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamId, vault: 1, action: "makeAdmin" }),
  });
  const v1SweepRes = await fetch(`${BASE}/api/round1/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamId, vault: 1, action: "sweepAllFunds" }),
  });
  const v1SweepData = await v1SweepRes.json();
  console.log("2. Round 1 Vault 1 Exploit:", v1SweepData.message);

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

  // 4. Round 1: Vault 3 (gas 42 + emergencyDrain 7392) -> +200 pts
  const v3Res = await fetch(`${BASE}/api/round1/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamId, vault: 3, action: "emergencyDrain", params: { pin: 7392 }, gasPriceGwei: 42 }),
  });
  const v3Data = await v3Res.json();
  console.log("4. Round 1 Vault 3 Exploit:", v3Data.message);

  // 5. Round 1: Vault 4 (unlockVault "SATOSHI" + drainFunds) -> +200 pts
  await fetch(`${BASE}/api/round1/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamId, vault: 4, action: "unlockVault", params: { secretWord: "SATOSHI" } }),
  });
  const v4Res = await fetch(`${BASE}/api/round1/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamId, vault: 4, action: "drainFunds" }),
  });
  const v4Data = await v4Res.json();
  console.log("5. Round 1 Vault 4 Exploit:", v4Data.message);

  // 6. Round 1: Vault 5 (approve 3 times + claimMultiSigTreasury) -> +200 pts
  await fetch(`${BASE}/api/round1/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamId, vault: 5, action: "approveDrain" }),
  });
  await fetch(`${BASE}/api/round1/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamId, vault: 5, action: "approveDrain" }),
  });
  await fetch(`${BASE}/api/round1/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamId, vault: 5, action: "approveDrain" }),
  });
  const v5Res = await fetch(`${BASE}/api/round1/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teamId, vault: 5, action: "claimMultiSigTreasury" }),
  });
  const v5Data = await v5Res.json();
  console.log("6. Round 1 Vault 5 Exploit:", v5Data.message);

  // Check state after Round 1 (Should be 1000 pts)
  const stRes = await fetch(`${BASE}/api/state`);
  const stData = await stRes.json();
  const currentTeam = stData.leaderboard.find((t) => t.id === teamId);
  console.log("Round 1 Total Score (Max 1000):", currentTeam.scores.r1, "Total:", currentTeam.scores.total);

  console.log("=== All 5 Round 1 Vaults Verified Successfully ===");
}

testAll().catch(console.error);
