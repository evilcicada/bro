const express = require('express');

const router = express.Router();

function requireAuth(req, res, next) {
  if (!req.session.user) return res.redirect('/auth/login');
  next();
}

router.get('/', (req, res) => {
  res.render('landing');
});

router.get('/dashboard', requireAuth, (req, res) => {
  const user = req.session.user;
  res.render('dashboard', { user });
});

module.exports = router;
