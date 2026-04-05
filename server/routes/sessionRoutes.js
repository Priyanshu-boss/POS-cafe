const express = require('express');
const router  = express.Router();
const Session = require('../models/Session');
const Order   = require('../models/Order');

// GET /api/sessions  — list sessions (latest first)
router.get('/', async (req, res) => {
  try {
    const sessions = await Session.find().sort({ createdAt: -1 }).limit(20);
    res.json(sessions);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// GET /api/sessions/active — get current open session (if any)
router.get('/active', async (req, res) => {
  try {
    const session = await Session.findOne({ status: 'open' }).sort({ createdAt: -1 });
    res.json(session || null);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// POST /api/sessions — open a new session
router.post('/', async (req, res) => {
  try {
    // Close any previously open sessions first
    await Session.updateMany({ status: 'open' }, { status: 'closed', closedAt: new Date() });

    const session = await Session.create({
      user:           req.body.userId || null,
      status:         'open',
      openingAmount:  req.body.openingAmount || 0,
      openedAt:       new Date(),
    });
    res.status(201).json(session);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

// PUT /api/sessions/:id — close session
router.put('/:id', async (req, res) => {
  try {
    // Calculate closing amount from completed orders in this session
    const orders = await Order.find({ session: req.params.id });
    const closingAmount = orders.reduce((s, o) => s + (Number(o.totalAmount) || 0), 0);

    const session = await Session.findByIdAndUpdate(
      req.params.id,
      { status: 'closed', closedAt: new Date(), closingAmount: req.body.closingAmount ?? closingAmount },
      { new: true }
    );
    res.json(session);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

module.exports = router;
