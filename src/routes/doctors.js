const express = require('express');
const { Op } = require('sequelize');
const { Doctor, User, DoctorAvailability, TimeSlot, Review } = require('../models');
const { query, param } = require('express-validator');
const { validate } = require('../middleware/validate');

const router = express.Router();

router.get('/', validate([
  query('specialization').optional().isString(),
  query('search').optional().isString(),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
]), async (req, res) => {
  const { specialization, search, page = 1, limit = 20 } = req.query;
  const where = {};
  if (specialization) where.specialization = specialization;
  const userWhere = {};
  if (search) userWhere.full_name = { [Op.like]: `%${search}%` };
  const offset = (Number(page) - 1) * Number(limit);
  const doctors = await Doctor.findAndCountAll({
    where,
    include: [{ model: User, as: 'user', where: userWhere, attributes: ['id', 'full_name', 'profile_image_url', 'email', 'phone_number'] }],
    limit: Number(limit),
    offset,
    order: [['rating', 'DESC']],
  });
  res.json({ data: doctors.rows, total: doctors.count, page: Number(page), limit: Number(limit) });
});

router.get('/:id', validate([param('id').isString()]), async (req, res) => {
  const doc = await Doctor.findByPk(req.params.id, { include: [{ model: User, as: 'user' }] });
  if (!doc) return res.status(404).json({ error: 'Not found' });
  res.json(doc);
});

router.get('/:id/availability', validate([
  param('id').isString(),
  query('date').optional().isISO8601(),
  query('days_ahead').optional().isInt({ min: 1, max: 60 }).toInt(),
]), async (req, res) => {
  const { date, days_ahead = 7 } = req.query;
  const doctorId = req.params.id;
  const availability = await DoctorAvailability.findAll({ where: { doctor_id: doctorId } });
  const slots = await TimeSlot.findAll({ where: { doctor_id: doctorId } });
  res.json({ availability, slots });
});

router.get('/:id/reviews', validate([
  param('id').isString(),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
]), async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const offset = (Number(page) - 1) * Number(limit);
  const result = await Review.findAndCountAll({ where: { doctor_id: req.params.id }, limit: Number(limit), offset, order: [['createdAt', 'DESC']] });
  res.json({ data: result.rows, total: result.count, page: Number(page), limit: Number(limit) });
});

module.exports = router;

