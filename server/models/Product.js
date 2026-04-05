const mongoose = require('mongoose');

const variantValueSchema = new mongoose.Schema({
  label:      { type: String, required: true },
  extraPrice: { type: Number, default: 0 },
});

const variantSchema = new mongoose.Schema({
  attribute: { type: String, required: true }, // e.g. "Pack", "Size"
  values: [variantValueSchema],
});

const productSchema = new mongoose.Schema({
  name:              { type: String, required: true },
  category:          { type: String, required: true },
  price:             { type: Number, required: true },
  unit:              { type: String, default: 'Unit' },
  tax:               { type: Number, default: 5 },   // GST %
  description:       { type: String, default: '' },
  active:            { type: Boolean, default: true },
  image:             { type: String },
  estimatedPrepTime: { type: Number, default: 15 },
  variants:          [variantSchema],
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
