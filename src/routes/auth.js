const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');

const router = express.Router();

const professionalRoles = new Set(['nurse', 'doctor', 'surgeon', 'counsellor']);

function deriveRoleFromUsername(username) {
  const lower = String(username || '').toLowerCase();
  if (professionalRoles.has(lower)) return lower;
  return 'patient';
}

router.get('/login', (req, res) => {
  res.render('login');
});

router.get('/register', (req, res) => {
  res.render('register');
});

router.post('/register',
  body('username').isString().trim().isLength({ min: 3 }),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('fullName').isString().trim().notEmpty(),
  body('dateOfBirth').isISO8601(),
  body('gender').isIn(['male', 'female', 'other']),
  body('phone').isString().trim().notEmpty(),
  body('address').isString().trim().notEmpty(),
  body('emergencyContactName').isString().trim().notEmpty(),
  body('emergencyContactPhone').isString().trim().notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render('register', { errors: errors.array() });
    }
    const { username, email, password, fullName, dateOfBirth, gender, phone, address, emergencyContactName, emergencyContactPhone, medicalHistory } = req.body;
    try {
      const existing = await User.findOne({ $or: [{ username: username.toLowerCase() }, { email: email.toLowerCase() }] });
      if (existing) {
        return res.status(400).render('register', { errors: [{ msg: 'Username or email already in use' }] });
      }
      const passwordHash = await User.hashPassword(password);
      const role = deriveRoleFromUsername(username);
      const user = await User.create({
        username: username.toLowerCase(),
        email: email.toLowerCase(),
        passwordHash,
        role,
        biodata: { fullName, dateOfBirth, gender, phone, address, emergencyContactName, emergencyContactPhone, medicalHistory: medicalHistory || '' }
      });
      req.session.user = { id: user._id, username: user.username, role: user.role };
      res.redirect('/dashboard');
    } catch (e) {
      console.error(e);
      res.status(500).render('register', { errors: [{ msg: 'Registration failed' }] });
    }
  }
);

router.post('/login',
  body('username').isString().trim(),
  body('password').isString(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render('login', { errors: errors.array() });
    }
    const { username, password } = req.body;
    try {
      const user = await User.findOne({ username: username.toLowerCase() });
      if (!user) return res.status(400).render('login', { errors: [{ msg: 'Invalid credentials' }] });
      const ok = await user.comparePassword(password);
      if (!ok) return res.status(400).render('login', { errors: [{ msg: 'Invalid credentials' }] });
      req.session.user = { id: user._id, username: user.username, role: user.role };
      res.redirect('/dashboard');
    } catch (e) {
      console.error(e);
      res.status(500).render('login', { errors: [{ msg: 'Login failed' }] });
    }
  }
);

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
});

module.exports = router;
