export interface ForensicsTx {
  hash: string;
  blockNumber: number;
  timestamp: string;
  from: string; // Source of funds (who lost / sent the funds)
  to: string;   // Destination of funds (who received the funds)
  caller?: string; // Contract caller / initiator
  contractTarget?: string; // Contract targeted
  method: string;
  value: string; // ETH value
  tokenSymbol?: string;
  tokenAmount?: string;
  gasUsed: number;
  gasPrice: string;
  status: "Success" | "Reverted";
  inputDataHex: string;
  inputDataDecoded: string;
  memo?: string;
}

export interface ForensicsAddress {
  address: string;
  label: string;
  tag?: string;
  ethBalance: string;
  tokens: { [symbol: string]: string };
  isContract: boolean;
  notes?: string;
}

export const FORENSICS_ADDRESSES: Record<string, ForensicsAddress> = {
  "0x1111979b0c609A5a8C6734125b0451C2e591DA3b": {
    address: "0x1111979b0c609A5a8C6734125b0451C2e591DA3b",
    label: "Victim",
    tag: "Treasury Contract",
    ethBalance: "4.50 ETH",
    tokens: {
      CLUB: "0 (Drained)",
      USDC: "12,450.00",
      DAI: "5,000.00",
    },
    isContract: true,
    notes: "Treasury multi-sig contract holding genesis community funds.",
  },
  "0xdeadBEEF8928372b6471448b11162491aD46dEAd": {
    address: "0xdeadBEEF8928372b6471448b11162491aD46dEAd",
    label: "Account 1",
    tag: "EOA",
    ethBalance: "1.82 ETH",
    tokens: {
      CLUB: "0",
      SHADOW: "0",
    },
    isContract: false,
    notes: "Externally owned account.",
  },
  "0x3333f286810aBc029A844B1c2D3e9811C8763333": {
    address: "0x3333f286810aBc029A844B1c2D3e9811C8763333",
    label: "Account 2",
    tag: "EOA",
    ethBalance: "34.19 ETH",
    tokens: {
      ETH: "34.19",
      CLUB: "2,000",
    },
    isContract: false,
    notes: "Externally owned account.",
  },
  "0x77776a9117b2b73010b91e7041f0212dbd1c7777": {
    address: "0x77776a9117b2b73010b91e7041f0212dbd1c7777",
    label: "Account 3",
    tag: "Protocol Pool Contract",
    ethBalance: "182.40 ETH",
    tokens: {
      CLUB: "950,000.00",
      SHADOW: "1,500,000.00",
    },
    isContract: true,
    notes: "Automated liquidity and swap router contract.",
  },
  "0x8888c39e240a1b244793fdf6c63a76bbd5068888": {
    address: "0x8888c39e240a1b244793fdf6c63a76bbd5068888",
    label: "Account 4",
    tag: "EOA",
    ethBalance: "0.45 ETH",
    tokens: {
      SHADOW: "190,000.00",
    },
    isContract: false,
    notes: "Externally owned account.",
  },
  "0xAAAA111122223333444455556666777788889999": {
    address: "0xAAAA111122223333444455556666777788889999",
    label: "Account 5",
    tag: "EOA",
    ethBalance: "0.01 ETH",
    tokens: {
      CLUB: "15,000.00",
    },
    isContract: false,
    notes: "Externally owned account.",
  },
  "0xBBBB111122223333444455556666777788889999": {
    address: "0xBBBB111122223333444455556666777788889999",
    label: "Account 6",
    tag: "EOA",
    ethBalance: "0.01 ETH",
    tokens: {
      CLUB: "20,000.00",
    },
    isContract: false,
    notes: "Externally owned account.",
  },
  "0xCCCC111122223333444455556666777788889999": {
    address: "0xCCCC111122223333444455556666777788889999",
    label: "Account 7",
    tag: "EOA",
    ethBalance: "0.01 ETH",
    tokens: {
      CLUB: "15,000.00",
    },
    isContract: false,
    notes: "Externally owned account.",
  },
};

export const FORENSICS_TRANSACTIONS: ForensicsTx[] = [
  {
    hash: "0xTx0001874628193847291028471029384719283746192837461928374619283746",
    blockNumber: 18491020,
    timestamp: "10 mins before heist",
    from: "0x3333f286810aBc029A844B1c2D3e9811C8763333",
    to: "0xdeadBEEF8928372b6471448b11162491aD46dEAd",
    method: "transfer(address,uint256)",
    value: "2.50 ETH",
    gasUsed: 21000,
    gasPrice: "18 Gwei",
    status: "Success",
    inputDataHex: "0x6d6f7269617274792e657468206761732070726f766973696f6e",
    inputDataDecoded: "moriarty.eth gas provision",
    memo: "Gas provisioning transaction: 2.50 ETH transferred from Account 2 to Account 1.",
  },
  {
    hash: "0xTx9a4b1c8e7f223100dfac892716301bbac4910283c748261904a6217482910fa",
    blockNumber: 18491035,
    timestamp: "0 mins (The Heist)",
    from: "0x1111979b0c609A5a8C6734125b0451C2e591DA3b", // Victim (Source of drained funds)
    to: "0xdeadBEEF8928372b6471448b11162491aD46dEAd",   // Account 1 (Recipient of drained funds)
    caller: "0xdeadBEEF8928372b6471448b11162491aD46dEAd",
    contractTarget: "0x1111979b0c609A5a8C6734125b0451C2e591DA3b",
    method: "drainTokens(address,uint256)",
    value: "0.00 ETH",
    tokenSymbol: "CLUB",
    tokenAmount: "1,000,000.00 CLUB",
    gasUsed: 142500,
    gasPrice: "42 Gwei",
    status: "Success",
    inputDataHex: "0x5a45524f5f4441595f425245414348",
    inputDataDecoded: "ZERO_DAY_BREACH",
    memo: "Zero-Day Heist: 1,000,000 CLUB drained from Victim into Account 1 via drainTokens().",
  },
  {
    hash: "0xTx1001aaccb12398471928374619283746192837461928374619283746192837aa",
    blockNumber: 18491037,
    timestamp: "1 min after heist",
    from: "0xdeadBEEF8928372b6471448b11162491aD46dEAd",
    to: "0xAAAA111122223333444455556666777788889999",
    method: "transfer(address,uint256)",
    value: "0.00 ETH",
    tokenSymbol: "CLUB",
    tokenAmount: "15,000.00 CLUB",
    gasUsed: 52000,
    gasPrice: "25 Gwei",
    status: "Success",
    inputDataHex: "0x6465636f795f616c706861",
    inputDataDecoded: "decoy_alpha",
    memo: "Token transfer: 15,000.00 CLUB transferred from Account 1 to Account 5.",
  },
  {
    hash: "0xTx1002bbccb12398471928374619283746192837461928374619283746192837bb",
    blockNumber: 18491038,
    timestamp: "2 mins after heist",
    from: "0xdeadBEEF8928372b6471448b11162491aD46dEAd",
    to: "0xBBBB111122223333444455556666777788889999",
    method: "transfer(address,uint256)",
    value: "0.00 ETH",
    tokenSymbol: "CLUB",
    tokenAmount: "20,000.00 CLUB",
    gasUsed: 52000,
    gasPrice: "25 Gwei",
    status: "Success",
    inputDataHex: "0x6465636f795f62657461",
    inputDataDecoded: "decoy_beta",
    memo: "Token transfer: 20,000.00 CLUB transferred from Account 1 to Account 6.",
  },
  {
    hash: "0xTx1003ccccb12398471928374619283746192837461928374619283746192837cc",
    blockNumber: 18491039,
    timestamp: "3 mins after heist",
    from: "0xdeadBEEF8928372b6471448b11162491aD46dEAd",
    to: "0xCCCC111122223333444455556666777788889999",
    method: "transfer(address,uint256)",
    value: "0.00 ETH",
    tokenSymbol: "CLUB",
    tokenAmount: "15,000.00 CLUB",
    gasUsed: 52000,
    gasPrice: "25 Gwei",
    status: "Success",
    inputDataHex: "0x6465636f795f67616d6d61",
    inputDataDecoded: "decoy_gamma",
    memo: "Token transfer: 15,000.00 CLUB transferred from Account 1 to Account 7.",
  },
  {
    hash: "0xTx7777mix888839218293847291028374619283746192837461928374619283777",
    blockNumber: 18491040,
    timestamp: "4 mins after heist",
    from: "0xdeadBEEF8928372b6471448b11162491aD46dEAd",
    to: "0x77776a9117b2b73010b91e7041f0212dbd1c7777",
    method: "depositToMixer(address,uint256)",
    value: "0.00 ETH",
    tokenSymbol: "CLUB",
    tokenAmount: "950,000.00 CLUB",
    gasUsed: 98000,
    gasPrice: "35 Gwei",
    status: "Success",
    inputDataHex: "0x6d697865725f696e67657374696f6e",
    inputDataDecoded: "mixer_ingestion",
    memo: "Token deposit: 950,000.00 CLUB deposited from Account 1 to Account 3 via depositToMixer().",
  },
  {
    hash: "0xTx8888split9999128374619283746192837461928374619283746192837461988",
    blockNumber: 18491048,
    timestamp: "8 mins after heist",
    from: "0x77776a9117b2b73010b91e7041f0212dbd1c7777",
    to: "0x8888c39e240a1b244793fdf6c63a76bbd5068888",
    method: "disburseCut(address,uint256)",
    value: "0.00 ETH",
    tokenSymbol: "SHADOW",
    tokenAmount: "190,000.00 SHADOW",
    gasUsed: 84000,
    gasPrice: "30 Gwei",
    status: "Success",
    inputDataHex: "0x323025206163636f6d706c6963652073796e64696361746520637574",
    inputDataDecoded: "20% accomplice syndicate cut",
    memo: "Disbursement: 190,000.00 SHADOW disbursed from Account 3 to Account 4 via disburseCut().",
  },
];

export const FORENSICS_CHECKPOINTS = [
  {
    id: "c1",
    title: "Checkpoint 1: Initial Infiltrator",
    prompt: "Find the wallet address (0x...) that initially drained the 1,000,000 CLUB tokens from Victim.",
    placeholder: "0x...",
    points: 200,
    acceptedAnswers: [
      "0xdeadBEEF8928372b6471448b11162491aD46dEAd".toLowerCase(),
      "0xdeadBEEF8928372b6471448b11162491aD46dEAd",
    ],
    hint: "Start at the Victim address (0x1111...DA3b) in the ledger and find which address received the 1,000,000 CLUB transfer.",
  },
  {
    id: "c2",
    title: "Checkpoint 2: The Secret Hex Code",
    prompt: "Decode the hex Input Data inside the initial heist transaction and enter the secret phrase.",
    placeholder: "SECRET_CODE...",
    points: 200,
    acceptedAnswers: ["ZERO_DAY_BREACH"],
    hint: "Click Inspect on the 1,000,000 CLUB heist transaction and toggle the Input Data viewer to Decoded UTF-8.",
  },
  {
    id: "c3",
    title: "Checkpoint 3: The Mixer Destination",
    prompt: "Account 1 sent transactions to 4 different accounts. Three were small dust transfers; identify the Mixer contract address that received the real 950,000 CLUB tokens.",
    placeholder: "0x...",
    points: 200,
    acceptedAnswers: [
      "0x77776a9117b2b73010b91e7041f0212dbd1c7777".toLowerCase(),
      "0x77776a9117b2b73010b91e7041f0212dbd1c7777",
    ],
    hint: "Filter or look through outgoing transactions from Account 1; find the massive 950,000 CLUB deposit.",
  },
  {
    id: "c4",
    title: "Checkpoint 4: The Accomplice Cut",
    prompt: "The Mixer contract swapped the CLUB tokens on a DEX for a new token and sent a 20% cut to an accomplice. Enter that recipient wallet address.",
    placeholder: "0x...",
    points: 200,
    acceptedAnswers: [
      "0x8888c39e240a1b244793fdf6c63a76bbd5068888".toLowerCase(),
      "0x8888c39e240a1b244793fdf6c63a76bbd5068888",
    ],
    hint: "Examine outgoing transactions from Account 3 to find the disburseCut transaction with 190,000 SHADOW.",
  },
  {
    id: "c5",
    title: "Checkpoint 5: Sponsor True Identity (ENS)",
    prompt: "Identify the true identity (ENS name) of the attacker sponsor by tracing who sent the very first gas-funding ETH transaction into Account 1 before the heist began.",
    placeholder: "name.eth",
    points: 200,
    acceptedAnswers: [
      "moriarty.eth".toLowerCase(),
      "moriarty.eth",
    ],
    hint: "Look at the earliest incoming transaction into Account 1 (10 mins before heist) and read its decoded memo/input data.",
  },
];
