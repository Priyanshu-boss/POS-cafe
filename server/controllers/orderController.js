const Order = require('../models/Order');

exports.getOrders = async (req, res) => {
  try {
    // Optional filters based on query params
    const filter = {};
    if (req.query.kitchenStatus) filter.kitchenStatus = req.query.kitchenStatus;
    if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;
    
    const orders = await Order.find(filter).populate('table items.product').sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createOrder = async (req, res) => {
  try {
    const order = new Order(req.body);
    // Generate order number if not provided
    if (!order.orderNumber) {
        order.orderNumber = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
    }
    
    await order.save();
    
    const populatedOrder = await Order.findById(order._id).populate('table items.product');
    
    const io = req.app.get('io');
    if (io) {
      io.emit('order_added', populatedOrder);
    }
    
    res.status(201).json(populatedOrder);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { kitchenStatus, paymentStatus, paymentMethod } = req.body;
    
    const updates = {};
    if (kitchenStatus) updates.kitchenStatus = kitchenStatus;
    if (paymentStatus) updates.paymentStatus = paymentStatus;
    if (paymentMethod) updates.paymentMethod = paymentMethod;

    const order = await Order.findByIdAndUpdate(id, updates, { new: true }).populate('table items.product');
    
    const io = req.app.get('io');
    if (io) {
      io.emit('order_status_changed', order);
    }
    
    res.json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
