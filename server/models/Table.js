const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema({
  tableNumber: { type: String, required: true },
  floor: { type: String, default: 'Ground Floor' },
  seats: { type: Number, default: 2 },
  active: { type: Boolean, default: true },
  isReserved: { type: Boolean, default: false },
  reservationName: { type: String },
  reservationTime: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Table', tableSchema);
