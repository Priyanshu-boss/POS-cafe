const express  = require('express');
const router   = express.Router();
const Settings = require('../models/Settings');

const DEFAULT_PM = [
  { id: 'cash',    label: 'Cash',    enabled: true },
  { id: 'digital', label: 'Digital', enabled: true },
  { id: 'upi',     label: 'UPI / QR',enabled: true },
];

// GET /api/settings
router.get('/', async (req, res) => {
  try {
    let s = await Settings.findOne({ singleton: true });
    if (!s) {
      s = await Settings.create({ singleton: true, paymentMethods: DEFAULT_PM });
    }
    res.json(s);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// PUT /api/settings
router.put('/', async (req, res) => {
  try {
    let s = await Settings.findOneAndUpdate(
      { singleton: true },
      { $set: req.body },
      { new: true, upsert: true }
    );
    res.json(s);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

module.exports = router;
