const express = require('express');
const { body, query, param } = require('express-validator');
const { validate } = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const { ConsultationBooking, Doctor, TimeSlot } = require('../models');

const router = express.Router();

router.post(
  '/',
  authenticate,
  validate([
    body('doctor_id').isString(),
    body('consultation_type').isIn(['video', 'audio', 'chat']),
    body('scheduled_date').isISO8601(),
    body('scheduled_time').matches(/^\d{2}:\d{2}(:\d{2})?$/),
    body('patient_notes').optional().isString(),
  ]),
  async (req, res) => {
    const { doctor_id, consultation_type, scheduled_date, scheduled_time, patient_notes } = req.body;
    const doctor = await Doctor.findByPk(doctor_id);
    if (!doctor) return res.status(404).json({ error: 'Doctor not found' });
    const booking = await ConsultationBooking.create({
      patient_id: req.user.sub,
      doctor_id,
      consultation_type,
      scheduled_date,
      scheduled_time,
      patient_notes,
      consultation_fee: doctor.consultation_fee,
    });
    res.status(201).json(booking);
  }
);

router.get('/', authenticate, validate([
  query('status').optional().isIn(['scheduled','confirmed','in_progress','completed','cancelled','no_show']),
  query('date_from').optional().isISO8601(),
  query('date_to').optional().isISO8601(),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
]), async (req, res) => {
  const { status, date_from, date_to, page = 1, limit = 20 } = req.query;
  const where = { patient_id: req.user.sub };
  if (status) where.status = status;
  if (date_from) where.scheduled_date = { ...(where.scheduled_date || {}), $gte: date_from };
  if (date_to) where.scheduled_date = { ...(where.scheduled_date || {}), $lte: date_to };
  const offset = (Number(page) - 1) * Number(limit);
  const result = await ConsultationBooking.findAndCountAll({ where, limit: Number(limit), offset, order: [['scheduled_date', 'DESC'], ['scheduled_time', 'DESC']] });
  res.json({ data: result.rows, total: result.count, page: Number(page), limit: Number(limit) });
});

router.get('/:id', authenticate, validate([param('id').isString()]), async (req, res) => {
  const booking = await ConsultationBooking.findByPk(req.params.id);
  if (!booking || booking.patient_id !== req.user.sub) return res.status(404).json({ error: 'Not found' });
  res.json(booking);
});

router.put(
  '/:id',
  authenticate,
  validate([
    param('id').isString(),
    body('scheduled_date').optional().isISO8601(),
    body('scheduled_time').optional().matches(/^\d{2}:\d{2}(:\d{2})?$/),
    body('patient_notes').optional().isString(),
  ]),
  async (req, res) => {
    const booking = await ConsultationBooking.findByPk(req.params.id);
    if (!booking || booking.patient_id !== req.user.sub) return res.status(404).json({ error: 'Not found' });
    await booking.update(req.body);
    res.json(booking);
  }
);

router.delete('/:id', authenticate, validate([param('id').isString()]), async (req, res) => {
  const booking = await ConsultationBooking.findByPk(req.params.id);
  if (!booking || booking.patient_id !== req.user.sub) return res.status(404).json({ error: 'Not found' });
  await booking.update({ status: 'cancelled' });
  res.status(204).send();
});

module.exports = router;

