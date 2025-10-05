const express = require('express');
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const bcrypt = require('bcrypt');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../utils/jwt');
const User = require('../models/User');
const OtpCode = require('../models/OtpCode');
const { sendOtpWhatsApp } = require('../services/whatsapp');
const rateLimitMap = new Map(); // phone -> timestamps array

const router = express.Router();

// Request OTP
router.post('/request-otp', validate([
  body('phone_number').isString().isLength({ min: 8, max: 20 }),
  body('purpose').isIn(['login','signup']),
]), async (req, res) => {
  const { phone_number, purpose } = req.body;
  const now = Date.now();
  const windowMs = 5 * 60 * 1000; // 5 min window
  const maxSends = 5;
  const arr = (rateLimitMap.get(phone_number) || []).filter(ts => now - ts < windowMs);
  if (arr.length >= maxSends) return res.status(429).json({ error: 'Too many OTP requests. Try later.' });
  arr.push(now);
  rateLimitMap.set(phone_number, arr);
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const ttlMs = 2 * 60 * 1000; // 2 minutes
  const expires_at = new Date(Date.now() + ttlMs);
  await OtpCode.create({ phone_number, code, purpose, expires_at });
  try {
    await sendOtpWhatsApp(phone_number, code);
  } catch (e) {
    console.warn('WhatsApp send failed', e?.response?.data || e.message);
  }
  res.status(201).json({ message: 'OTP sent' });
});

// Verify OTP
router.post('/verify-otp', validate([
  body('phone_number').isString(),
  body('code').isString().isLength({ min: 6, max: 6 }),
  body('purpose').isIn(['login','signup']),
]), async (req, res) => {
  const { phone_number, code, purpose } = req.body;
  const otp = await OtpCode.findOne({ where: { phone_number, code, purpose, consumed: false } });
  if (!otp || new Date(otp.expires_at) < new Date()) return res.status(400).json({ error: 'Invalid or expired OTP' });
  await otp.update({ consumed: true });
  const user = await User.findOne({ where: { phone_number } });
  if (purpose === 'login') {
    if (!user) return res.json({ verified: true, phone_number });
    const access = signAccessToken({ sub: user.id, role: user.role });
    const refresh = signRefreshToken({ sub: user.id, role: user.role });
    return res.json({ user, access_token: access, refresh_token: refresh });
  }
  // signup flow: return temporary token to complete signup
  return res.json({ verified: true, phone_number });
});

// Complete signup after OTP verification
router.post('/complete-signup', validate([
  body('phone_number').isString(),
  body('full_name').isString().isLength({ min: 1 }),
  body('email').optional().isEmail().normalizeEmail(),
  body('role').optional().isIn(['patient','doctor','admin']),
]), async (req, res) => {
  const { phone_number, full_name, email, role } = req.body;
  let user = await User.findOne({ where: { phone_number } });
  if (user) return res.status(409).json({ error: 'User already exists' });
  user = await User.create({ phone_number, full_name, email, is_verified: true, role: role || 'patient' });
  const access = signAccessToken({ sub: user.id, role: user.role });
  const refresh = signRefreshToken({ sub: user.id, role: user.role });
  res.status(201).json({ user, access_token: access, refresh_token: refresh });
});

// Password login deprecated in favor of OTP; keep refresh/logout endpoints

router.post('/refresh-token', validate([body('refresh_token').isString()]), async (req, res) => {
  const { refresh_token } = req.body;
  try {
    const payload = verifyRefreshToken(refresh_token);
    const access = signAccessToken({ sub: payload.sub, role: payload.role });
    const refresh = signRefreshToken({ sub: payload.sub, role: payload.role });
    res.json({ access_token: access, refresh_token: refresh });
  } catch (err) {
    res.status(401).json({ error: 'Invalid refresh token' });
  }
});

router.post('/logout', validate([body('refresh_token').optional().isString()]), (req, res) => {
  res.json({ success: true });
});

router.post('/forgot-password', validate([body('email').isEmail().normalizeEmail()]), (req, res) => {
  res.status(202).json({ message: 'Password reset email queued (stub)' });
});

router.post(
  '/reset-password',
  validate([body('reset_token').isString(), body('new_password').isLength({ min: 8 })]),
  (req, res) => {
    res.json({ message: 'Password reset successful (stub)' });
  }
);

module.exports = router;

