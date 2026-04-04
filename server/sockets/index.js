module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log(`Socket Connected: ${socket.id}`);

    socket.on('new_order', (order) => {
      // Broadcast to kitchen and customer display
      io.emit('order_added', order);
    });

    socket.on('update_order_status', (data) => {
      // data: { orderId, status }
      io.emit('order_status_changed', data);
    });

    socket.on('disconnect', () => {
      console.log(`Socket Disconnected: ${socket.id}`);
    });
  });
};
