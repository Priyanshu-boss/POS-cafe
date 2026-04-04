const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true },
  unit: { type: String, default: 'Unit' },
  tax: { type: Number, default: 0 },
  description: { type: String },
  active: { type: Boolean, default: true },
  image: { type: String },
  estimatedPrepTime: { type: Number, default: 15 } // minutes
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
