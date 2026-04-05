const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name:     { type: String, default: 'Item' },
  quantity: { type: Number, default: 1 },
  price:    { type: Number, default: 0 },
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderNumber:   { type: String },
  table:         { type: mongoose.Schema.Types.ObjectId, ref: 'Table' },
  session:       { type: mongoose.Schema.Types.ObjectId, ref: 'Session' },
  items:         [orderItemSchema],
  totalAmount:   { type: Number, default: 0 },
  paymentMethod: { type: String, default: 'Unpaid' },   // no enum — accept anything
  paymentStatus: { type: String, default: 'Pending' },  // Pending | Completed
  kitchenStatus: { type: String, default: 'To Cook' },  // To Cook | Preparing | Ready | Completed
}, { timestamps: true });

// Always auto-generate a unique order number
orderSchema.pre('save', async function() {
  if (!this.orderNumber) {
    this.orderNumber = 'ORD-' + Date.now().toString(36).toUpperCase().slice(-5)
      + Math.floor(Math.random() * 900 + 100);
  }
});

module.exports = mongoose.model('Order', orderSchema);
