interface ContributionInput {
  studentId: string;
  studentName: string;
  category: 'study-help' | 'recycling' | 'volunteering' | 'event-support' | 'peer-mentoring';
  hours: number;
  description: string;
  location: string;
}

interface ContributionRecord extends ContributionInput {
  contributionId: string;
  tokenReward: number;
  createdAt: string;
}

interface BlockData {
  blockNumber: number;
  timestamp: string;
  previousHash: string;
  hash: string;
  nonce: number;
  miner: string;
  contributions: ContributionRecord[];
}

interface WalletSummary {
  studentId: string;
  studentName: string;
  totalTokens: number;
  contributionCount: number;
  totalHours: number;
  reputationTier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
}
