const mongoose = require('mongoose');

const paymentMethodSchema = new mongoose.Schema({
  id:      { type: String },   // 'cash' | 'digital' | 'upi'
  label:   { type: String },
  enabled: { type: Boolean, default: true },
});

const settingsSchema = new mongoose.Schema({
  singleton:      { type: Boolean, default: true, unique: true },  // only 1 doc
  upiId:          { type: String, default: '' },
  upiName:        { type: String, default: 'Odoo Cafe' },
  paymentMethods: [paymentMethodSchema],
  taxRate:        { type: Number, default: 5 },
  currency:       { type: String, default: 'INR' },
  currencySymbol: { type: String, default: '₹' },
}, { timestamps: true });

module.exports = mongoose.model('Settings', settingsSchema);
