const express = require('express');
const { body, param, query } = require('express-validator');
const { authenticate } = require('../middleware/auth');
const { HealthGoal, GoalProgress, GoalReminder, GoalCategory } = require('../models');
const { validate } = require('../middleware/validate');

const router = express.Router();

router.post(
  '/',
  authenticate,
  validate([
    body('title').isString().notEmpty(),
    body('category').isIn(['weight_management', 'fitness', 'nutrition', 'mental_health', 'sleep', 'medication', 'lifestyle', 'custom']),
    body('target_value').optional().isNumeric(),
    body('target_unit').optional().isString(),
    body('target_date').optional().isISO8601(),
    body('priority').optional().isIn(['low','medium','high']),
    body('is_recurring').optional().isBoolean(),
    body('recurrence_pattern').optional().isIn(['daily','weekly','monthly']),
  ]),
  async (req, res) => {
    const goal = await HealthGoal.create({ ...req.body, user_id: req.user.sub });
    res.status(201).json(goal);
  }
);

router.get('/', authenticate, validate([
  query('status').optional().isIn(['active','paused','completed','cancelled']),
  query('category').optional().isString(),
  query('priority').optional().isIn(['low','medium','high']),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
]), async (req, res) => {
  const { status, category, priority, page = 1, limit = 20 } = req.query;
  const where = { user_id: req.user.sub };
  if (status) where.status = status;
  if (category) where.category = category;
  if (priority) where.priority = priority;
  const offset = (Number(page) - 1) * Number(limit);
  const result = await HealthGoal.findAndCountAll({ where, limit: Number(limit), offset, order: [['createdAt', 'DESC']] });
  res.json({ data: result.rows, total: result.count, page: Number(page), limit: Number(limit) });
});

router.get('/:id', authenticate, validate([param('id').isString()]), async (req, res) => {
  const goal = await HealthGoal.findByPk(req.params.id, { include: [{ model: GoalProgress, as: 'progress' }, { model: GoalReminder, as: 'reminders' }] });
  if (!goal || goal.user_id !== req.user.sub) return res.status(404).json({ error: 'Not found' });
  res.json(goal);
});

router.put('/:id', authenticate, validate([param('id').isString()]), async (req, res) => {
  const goal = await HealthGoal.findByPk(req.params.id);
  if (!goal || goal.user_id !== req.user.sub) return res.status(404).json({ error: 'Not found' });
  await goal.update(req.body);
  res.json(goal);
});

router.delete('/:id', authenticate, validate([param('id').isString()]), async (req, res) => {
  const goal = await HealthGoal.findByPk(req.params.id);
  if (!goal || goal.user_id !== req.user.sub) return res.status(404).json({ error: 'Not found' });
  await goal.destroy();
  res.status(204).send();
});

router.post('/:id/progress', authenticate, validate([
  param('id').isString(),
  body('recorded_value').isNumeric(),
  body('recorded_date').isISO8601(),
  body('mood_rating').optional().isInt({ min: 1, max: 5 }),
]), async (req, res) => {
  const goal = await HealthGoal.findByPk(req.params.id);
  if (!goal || goal.user_id !== req.user.sub) return res.status(404).json({ error: 'Not found' });
  const progress = await GoalProgress.create({ ...req.body, goal_id: goal.id });
  res.status(201).json(progress);
});

router.get('/:id/progress', authenticate, validate([
  param('id').isString(),
  query('date_from').optional().isISO8601(),
  query('date_to').optional().isISO8601(),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
]), async (req, res) => {
  const goal = await HealthGoal.findByPk(req.params.id);
  if (!goal || goal.user_id !== req.user.sub) return res.status(404).json({ error: 'Not found' });
  const { date_from, date_to, page = 1, limit = 20 } = req.query;
  const where = { goal_id: goal.id };
  const offset = (Number(page) - 1) * Number(limit);
  const result = await GoalProgress.findAndCountAll({ where, limit: Number(limit), offset, order: [['recorded_date', 'DESC']] });
  res.json({ data: result.rows, total: result.count, page: Number(page), limit: Number(limit) });
});

router.put('/:id/progress/:progress_id', authenticate, validate([
  param('id').isString(),
  param('progress_id').isString(),
]), async (req, res) => {
  const goal = await HealthGoal.findByPk(req.params.id);
  if (!goal || goal.user_id !== req.user.sub) return res.status(404).json({ error: 'Not found' });
  const progress = await GoalProgress.findByPk(req.params.progress_id);
  if (!progress || progress.goal_id !== goal.id) return res.status(404).json({ error: 'Not found' });
  await progress.update(req.body);
  res.json(progress);
});

router.delete('/:id/progress/:progress_id', authenticate, validate([
  param('id').isString(),
  param('progress_id').isString(),
]), async (req, res) => {
  const goal = await HealthGoal.findByPk(req.params.id);
  if (!goal || goal.user_id !== req.user.sub) return res.status(404).json({ error: 'Not found' });
  const progress = await GoalProgress.findByPk(req.params.progress_id);
  if (!progress || progress.goal_id !== goal.id) return res.status(404).json({ error: 'Not found' });
  await progress.destroy();
  res.status(204).send();
});

router.post('/:id/reminders', authenticate, validate([
  param('id').isString(),
  body('reminder_time').matches(/^\d{2}:\d{2}(:\d{2})?$/),
  body('days_of_week').optional().isArray(),
  body('message').optional().isString(),
]), async (req, res) => {
  const goal = await HealthGoal.findByPk(req.params.id);
  if (!goal || goal.user_id !== req.user.sub) return res.status(404).json({ error: 'Not found' });
  const reminder = await GoalReminder.create({ ...req.body, goal_id: goal.id });
  res.status(201).json(reminder);
});

router.get('/:id/reminders', authenticate, validate([param('id').isString()]), async (req, res) => {
  const goal = await HealthGoal.findByPk(req.params.id);
  if (!goal || goal.user_id !== req.user.sub) return res.status(404).json({ error: 'Not found' });
  const reminders = await GoalReminder.findAll({ where: { goal_id: goal.id } });
  res.json(reminders);
});

router.put('/:id/reminders/:reminder_id', authenticate, validate([
  param('id').isString(),
  param('reminder_id').isString(),
]), async (req, res) => {
  const goal = await HealthGoal.findByPk(req.params.id);
  if (!goal || goal.user_id !== req.user.sub) return res.status(404).json({ error: 'Not found' });
  const reminder = await GoalReminder.findByPk(req.params.reminder_id);
  if (!reminder || reminder.goal_id !== goal.id) return res.status(404).json({ error: 'Not found' });
  await reminder.update(req.body);
  res.json(reminder);
});

router.delete('/:id/reminders/:reminder_id', authenticate, validate([
  param('id').isString(),
  param('reminder_id').isString(),
]), async (req, res) => {
  const goal = await HealthGoal.findByPk(req.params.id);
  if (!goal || goal.user_id !== req.user.sub) return res.status(404).json({ error: 'Not found' });
  const reminder = await GoalReminder.findByPk(req.params.reminder_id);
  if (!reminder || reminder.goal_id !== goal.id) return res.status(404).json({ error: 'Not found' });
  await reminder.destroy();
  res.status(204).send();
});

router.get('/categories/list', authenticate, async (req, res) => {
  const cats = await GoalCategory.findAll();
  res.json(cats);
});

router.post('/categories', authenticate, body('name').isString().notEmpty(), async (req, res) => {
  const cat = await GoalCategory.create({ ...req.body, created_by_user: req.user.sub, is_custom: true });
  res.status(201).json(cat);
});

module.exports = router;

