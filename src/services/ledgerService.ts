import { createHash } from '../utils/hash.js';


const pendingContributions: ContributionRecord[] = [];
const blockchain: BlockData[] = [];

const TOKEN_MULTIPLIERS: Record<ContributionInput['category'], number> = {
  'study-help': 12,
  recycling: 8,
  volunteering: 15,
  'event-support': 10,
  'peer-mentoring': 18
};

const difficultyPrefix = '000';

const createGenesisBlock = (): BlockData => {
  const timestamp = new Date().toISOString();
  const payload = `0|${timestamp}|GENESIS|0|system|[]`;

  return {
    blockNumber: 0,
    timestamp,
    previousHash: '0',
    hash: createHash(payload),
    nonce: 0,
    miner: 'system',
    contributions: []
  };
};

if (blockchain.length === 0) {
  blockchain.push(createGenesisBlock());
}

const generateContributionId = (studentId: string): string => {
  const seed = `${studentId}-${Date.now()}-${Math.random()}`;
  return createHash(seed).slice(0, 12);
};

const calculateTokenReward = (category: ContributionInput['category'], hours: number): number => {
  return Math.round(TOKEN_MULTIPLIERS[category] * hours);
};

const mineHash = (
  blockNumber: number,
  timestamp: string,
  previousHash: string,
  nonce: number,
  miner: string,
  contributions: ContributionRecord[]
): string => {
  return createHash(
    `${blockNumber}|${timestamp}|${previousHash}|${nonce}|${miner}|${JSON.stringify(contributions)}`
  );
};

const getTier = (tokens: number): WalletSummary['reputationTier'] => {
  if (tokens >= 400) return 'Platinum';
  if (tokens >= 250) return 'Gold';
  if (tokens >= 120) return 'Silver';
  return 'Bronze';
};

export const addContribution = (payload: ContributionInput): ContributionRecord => {
  const contribution: ContributionRecord = {
    ...payload,
    contributionId: generateContributionId(payload.studentId),
    tokenReward: calculateTokenReward(payload.category, payload.hours),
    createdAt: new Date().toISOString()
  };

  pendingContributions.push(contribution);
  return contribution;
};

export const getPendingContributions = (): ContributionRecord[] => pendingContributions;

export const minePendingContributions = (miner: string): BlockData => {
  if (pendingContributions.length === 0) {
    throw new Error('There are no pending contributions to mine.');
  }

  const previousBlock = blockchain[blockchain.length - 1];
  const blockNumber = blockchain.length;
  const timestamp = new Date().toISOString();
  const contributionsToMine = [...pendingContributions];

  let nonce = 0;
  let hash = mineHash(blockNumber, timestamp, previousBlock.hash, nonce, miner, contributionsToMine);

  while (!hash.startsWith(difficultyPrefix)) {
    nonce += 1;
    hash = mineHash(blockNumber, timestamp, previousBlock.hash, nonce, miner, contributionsToMine);
  }

  const block: BlockData = {
    blockNumber,
    timestamp,
    previousHash: previousBlock.hash,
    hash,
    nonce,
    miner,
    contributions: contributionsToMine
  };

  blockchain.push(block);
  pendingContributions.length = 0;
  return block;
};

export const getBlockchain = (): BlockData[] => blockchain;

export const validateBlockchain = (): { valid: boolean; issues: string[] } => {
  const issues: string[] = [];

  for (let index = 1; index < blockchain.length; index += 1) {
    const currentBlock = blockchain[index];
    const previousBlock = blockchain[index - 1];

    const recalculatedHash = mineHash(
      currentBlock.blockNumber,
      currentBlock.timestamp,
      currentBlock.previousHash,
      currentBlock.nonce,
      currentBlock.miner,
      currentBlock.contributions
    );

    if (currentBlock.hash !== recalculatedHash) {
      issues.push(`Block ${currentBlock.blockNumber} has been tampered with.`);
    }

    if (currentBlock.previousHash !== previousBlock.hash) {
      issues.push(
        `Block ${currentBlock.blockNumber} is not correctly linked to block ${previousBlock.blockNumber}.`
      );
    }
  }

  return { valid: issues.length === 0, issues };
};

export const getWalletByStudentId = (studentId: string): WalletSummary | null => {
  const allContributions = blockchain.flatMap((block) => block.contributions);
  const studentContributions = allContributions.filter(
    (contribution) => contribution.studentId.toLowerCase() === studentId.toLowerCase()
  );

  if (studentContributions.length === 0) {
    return null;
  }

  const totalTokens = studentContributions.reduce((total, item) => total + item.tokenReward, 0);
  const totalHours = studentContributions.reduce((total, item) => total + item.hours, 0);

  return {
    studentId: studentContributions[0].studentId,
    studentName: studentContributions[0].studentName,
    totalTokens,
    contributionCount: studentContributions.length,
    totalHours,
    reputationTier: getTier(totalTokens)
  };
};

export const getLeaderboard = (): WalletSummary[] => {
  const allContributions = blockchain.flatMap((block) => block.contributions);
  const grouped = new Map<string, ContributionRecord[]>();

  for (const contribution of allContributions) {
    const key = contribution.studentId.toLowerCase();
    const existing = grouped.get(key) ?? [];
    existing.push(contribution);
    grouped.set(key, existing);
  }

  return Array.from(grouped.values())
    .map((contributions) => {
      const totalTokens = contributions.reduce((total, item) => total + item.tokenReward, 0);
      const totalHours = contributions.reduce((total, item) => total + item.hours, 0);

      return {
        studentId: contributions[0].studentId,
        studentName: contributions[0].studentName,
        totalTokens,
        contributionCount: contributions.length,
        totalHours,
        reputationTier: getTier(totalTokens)
      };
    })
    .sort((a, b) => b.totalTokens - a.totalTokens)
    .slice(0, 10);
};
