const express = require('express');
const { body, param, query } = require('express-validator');
const { authenticate, requireRole } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { Patient, User, Doctor } = require('../models');

const router = express.Router();

// Get current user's patient profile
router.get('/me', authenticate, async (req, res) => {
  const pat = await Patient.findOne({ where: { user_id: req.user.sub } });
  if (!pat) return res.status(404).json({ error: 'Not found' });
  res.json(pat);
});

// Create or update patient profile for current user
router.put(
  '/me',
  authenticate,
  validate([
    body('doctor_id').optional().isString(),
    body('weight_kg').optional().isFloat({ min: 0 }),
    body('height_cm').optional().isFloat({ min: 0 }),
    body('bmi').optional().isFloat({ min: 0 }),
    body('assessment_data').optional().isObject(),
    body('allergies').optional().isString(),
    body('diseases').optional().isString(),
    body('diet_preferences').optional().isString(),
    body('location').optional().isString(),
  ]),
  async (req, res) => {
    const existing = await Patient.findOne({ where: { user_id: req.user.sub } });
    if (existing) {
      await existing.update(req.body);
      return res.json(existing);
    }
    const created = await Patient.create({ ...req.body, user_id: req.user.sub });
    res.status(201).json(created);
  }
);

// Admin/doctor: get patient by id
router.get('/:id', authenticate, validate([param('id').isString()]), async (req, res) => {
  const pat = await Patient.findByPk(req.params.id);
  if (!pat) return res.status(404).json({ error: 'Not found' });
  res.json(pat);
});

module.exports = router;



