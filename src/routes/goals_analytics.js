const express = require('express');
const { authenticate } = require('../middleware/auth');
const { HealthGoal, GoalProgress, UserPoints } = require('../models');
const { param } = require('express-validator');
const { validate } = require('../middleware/validate');

const router = express.Router();

router.get('/insights/:user_id', authenticate, validate([param('user_id').isString()]), async (req, res) => {
  const { user_id } = req.params;
  if (user_id !== req.user.sub) return res.status(403).json({ error: 'Forbidden' });
  const goals = await HealthGoal.findAll({ where: { user_id } });
  const progress = await GoalProgress.findAll({ include: [{ model: HealthGoal, as: 'goal', where: { user_id } }] });
  const completed = goals.filter(g => g.status === 'completed').length;
  const completion_rate = goals.length ? (completed / goals.length) * 100 : 0;
  const points = await UserPoints.findOne({ where: { user_id } });
  res.json({ completion_rate, streak_info: { current_streak: 0, longest_streak: 0 }, trends: {}, predictions: {}, points: points?.points || 0 });
});

router.get('/leaderboard', authenticate, async (req, res) => {
  res.json({ top_performers: [], user_rank: 0, total_participants: 0 });
});

module.exports = router;

