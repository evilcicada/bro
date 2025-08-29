const express = require('express');
const { v4: uuidv4 } = require('uuid');
const Message = require('../models/Message');
const User = require('../models/User');

const router = express.Router();

function requireAuth(req, res, next) {
  if (!req.session.user) return res.redirect('/auth/login');
  next();
}

router.get('/', requireAuth, async (req, res) => {
  const current = req.session.user;
  const professionals = await User.find({ role: { $in: ['nurse','doctor','surgeon','counsellor'] } }, 'username role');
  res.render('chat', { current, professionals });
});

router.get('/room/:id', requireAuth, async (req, res) => {
  const roomId = req.params.id;
  const messages = await Message.find({ roomId }).sort({ createdAt: 1 }).lean();
  res.json({ roomId, messages });
});

// Create or get room between two users (simple deterministic by sorting ids)
router.post('/room', requireAuth, async (req, res) => {
  const { otherUserId } = req.body;
  const currentUserId = req.session.user.id;
  const roomId = [currentUserId, otherUserId].sort().join(':');
  res.json({ roomId });
});

// Simple AI fallback endpoint (rule-based placeholder)
router.post('/ai', requireAuth, async (req, res) => {
  const { prompt } = req.body;
  const reply = `AI (not for medical advice): You said: ${String(prompt||'').slice(0,300)}`;
  res.json({ reply });
});

module.exports = router;
