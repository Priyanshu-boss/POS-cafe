const Order = require('../models/Order');

exports.getOrders = async (req, res) => {
  try {
    const filter = {};
    if (req.query.kitchenStatus) filter.kitchenStatus = req.query.kitchenStatus;
    if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;
    if (req.query.session)       filter.session       = req.query.session;

    const orders = await Order.find(filter)
      .populate('table')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    console.error('getOrders error:', err.message);
    res.status(500).json({ message: err.message });
  }
};

exports.createOrder = async (req, res) => {
  try {
    const body = req.body || {};

    // Build order — everything optional except items + totalAmount
    const order = new Order({
      items:         (body.items || []).map(i => ({
        product:  i.product  || undefined,
        name:     i.name     || 'Item',
        quantity: Number(i.quantity) || 1,
        price:    Number(i.price)    || 0,
      })),
      totalAmount:   Number(body.totalAmount)   || 0,
      paymentMethod: body.paymentMethod          || 'Unpaid',
      paymentStatus: body.paymentStatus          || 'Pending',
      kitchenStatus: body.kitchenStatus          || 'To Cook',
      table:         body.table                  || undefined,
      session:       body.session                || undefined,
    });

    await order.save();

    // Populate for response
    const saved = await Order.findById(order._id).populate('table');

    // Emit socket event
    const io = req.app.get('io');
    if (io) io.emit('order_added', saved);

    res.status(201).json(saved);
  } catch (err) {
    console.error('createOrder error:', err.message);
    res.status(400).json({ message: err.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const updates = {};
    ['kitchenStatus', 'paymentStatus', 'paymentMethod'].forEach(k => {
      if (req.body[k] !== undefined) updates[k] = req.body[k];
    });

    const order = await Order.findByIdAndUpdate(
      req.params.id, updates, { new: true }
    ).populate('table');

    const io = req.app.get('io');
    if (io) io.emit('order_status_changed', order);

    res.json(order);
  } catch (err) {
    console.error('updateOrder error:', err.message);
    res.status(400).json({ message: err.message });
  }
};
