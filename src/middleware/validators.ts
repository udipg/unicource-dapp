import { body, param } from 'express-validator';

export const validateContribution = [
  body('studentId')
    .trim()
    .notEmpty()
    .withMessage('studentId is required.')
    .isLength({ min: 4, max: 20 })
    .withMessage('studentId must be between 4 and 20 characters.'),
  body('studentName')
    .trim()
    .notEmpty()
    .withMessage('studentName is required.')
    .isLength({ min: 2, max: 60 })
    .withMessage('studentName must be between 2 and 60 characters.'),
  body('category')
    .isIn(['study-help', 'recycling', 'volunteering', 'event-support', 'peer-mentoring'])
    .withMessage('category is invalid.'),
  body('hours')
    .isFloat({ min: 0.5, max: 20 })
    .withMessage('hours must be between 0.5 and 20.'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('description is required.')
    .isLength({ min: 10, max: 160 })
    .withMessage('description must be between 10 and 160 characters.'),
  body('location')
    .trim()
    .notEmpty()
    .withMessage('location is required.')
    .isLength({ min: 2, max: 80 })
    .withMessage('location must be between 2 and 80 characters.')
];

export const validateMiner = [
  body('miner')
    .trim()
    .notEmpty()
    .withMessage('miner is required.')
    .isLength({ min: 2, max: 50 })
    .withMessage('miner must be between 2 and 50 characters.')
];

export const validateStudentId = [
  param('studentId')
    .trim()
    .notEmpty()
    .withMessage('studentId is required.')
    .isLength({ min: 4, max: 20 })
    .withMessage('studentId must be between 4 and 20 characters.')
];
