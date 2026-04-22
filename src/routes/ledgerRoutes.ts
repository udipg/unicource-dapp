import express from 'express';
import {
  createContribution,
  getHealth,
  getLedger,
  getPendingPool,
  getTopStudents,
  getWallet,
  mineBlock,
  validateLedger
} from '../controllers/ledgerController.js';
import { validateContribution, validateMiner, validateStudentId } from '../middleware/validators.js';

const router = express.Router();

router.get('/health', getHealth);
router.post('/contributions', validateContribution, createContribution);
router.get('/pending', getPendingPool);
router.post('/mine', validateMiner, mineBlock);
router.get('/ledger', getLedger);
router.get('/ledger/validate', validateLedger);
router.get('/wallet/:studentId', validateStudentId, getWallet);
router.get('/leaderboard', getTopStudents);

export default router;
