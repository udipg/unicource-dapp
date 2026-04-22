import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import {
  addContribution,
  getBlockchain,
  getLeaderboard,
  getPendingContributions,
  getWalletByStudentId,
  minePendingContributions,
  validateBlockchain
} from '../services/ledgerService.js';

const hasValidationErrors = (req: Request, res: Response): boolean => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    res.status(400).json({
      message: 'Validation failed.',
      details: errors.array()
    });
    return true;
  }

  return false;
};

export const getHealth = (_req: Request, res: Response): void => {
  res.status(200).json({
    app: 'UniProof dApp API',
    status: 'running',
    concept: 'A student community contribution ledger with blockchain-style validation.'
  });
};

export const createContribution = (req: Request, res: Response): void => {
  if (hasValidationErrors(req, res)) return;

  const contribution = addContribution(req.body as ContributionInput);

  res.status(201).json({
    message: 'Contribution submitted to the pending pool.',
    contribution
  });
};

export const getPendingPool = (_req: Request, res: Response): void => {
  const pending = getPendingContributions();
  res.status(200).json({
    count: pending.length,
    pendingContributions: pending
  });
};

export const mineBlock = (req: Request, res: Response): void => {
  if (hasValidationErrors(req, res)) return;

  try {
    const miner = String((req.body as { miner: string }).miner);
    const minedBlock = minePendingContributions(miner);

    res.status(201).json({
      message: 'New block mined successfully.',
      minedBlock
    });
  } catch (error) {
    res.status(400).json({
      message: error instanceof Error ? error.message : 'Unable to mine block.'
    });
  }
};

export const getLedger = (_req: Request, res: Response): void => {
  const ledger = getBlockchain();
  res.status(200).json({
    chainLength: ledger.length,
    ledger
  });
};

export const validateLedger = (_req: Request, res: Response): void => {
  const validation = validateBlockchain();
  res.status(200).json({
    message: validation.valid ? 'Ledger is valid.' : 'Ledger integrity issues detected.',
    ...validation
  });
};

export const getWallet = (req: Request, res: Response): void => {
  if (hasValidationErrors(req, res)) return;

  const studentId = String(req.params.studentId);
  const wallet = getWalletByStudentId(studentId);

  if (!wallet) {
    res.status(404).json({
      message: 'Wallet not found for that student.'
    });
    return;
  }

  res.status(200).json(wallet);
};

export const getTopStudents = (_req: Request, res: Response): void => {
  res.status(200).json({
    leaderboard: getLeaderboard()
  });
};