const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String }, // denormalized
  quantity: { type: Number, required: true, default: 1 },
  price: { type: Number, required: true },
});

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true },
  table: { type: mongoose.Schema.Types.ObjectId, ref: 'Table' },
  session: { type: mongoose.Schema.Types.ObjectId, ref: 'Session' },
  items: [orderItemSchema],
  totalAmount: { type: Number, required: true },
  paymentMethod: { type: String, enum: ['Cash', 'Digital', 'UPI QR', 'Unpaid'], default: 'Unpaid' },
  paymentStatus: { type: String, enum: ['Pending', 'Completed'], default: 'Pending' },
  kitchenStatus: { type: String, enum: ['To Cook', 'Preparing', 'Completed'], default: 'To Cook' }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
