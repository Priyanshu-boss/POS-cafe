import { useState, useEffect } from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import { Monitor, Package, CheckCircle2, Clock } from 'lucide-react';
import { API_BASE_URL } from '../config';

// This is a PUBLIC route — no auth required
// Open in a second screen/window for the customer
const CustomerDisplay = () => {
  const [currentOrder, setCurrentOrder] = useState(null);
  const [paid, setPaid]                  = useState(false);

  useEffect(() => {
    // Listen for real-time updates
    const s = io(API_BASE_URL);
    s.on('order_added', (order) => {
      setCurrentOrder(order);
      setPaid(order.paymentStatus === 'Completed');
    });
    s.on('order_status_changed', (order) => {
      setCurrentOrder(prev => prev?._id === order._id ? order : prev);
      if (order.paymentStatus === 'Completed') setPaid(true);
    });

    // Try to get latest pending order
    axios.get(`${API_BASE_URL}/api/orders?paymentStatus=Pending`)
      .then(r => {
        const orders = Array.isArray(r.data) ? r.data : [];
        if (orders.length) { setCurrentOrder(orders[0]); setPaid(false); }
      }).catch(() => {});

    return () => s.disconnect();
  }, []);

  const subtotal = (currentOrder?.items || []).reduce((s, i) => s + (Number(i.price) * i.quantity), 0);
  const tax      = subtotal * 0.05;
  const total    = subtotal + tax;

  return (
    <div className="min-h-screen bg-dark-950 aurora-bg flex flex-col items-center justify-center p-8 text-slate-100 font-inter">

      {/* Brand header */}
      <div className="flex items-center gap-3 mb-10">
        <div className="w-12 h-12 bg-primary-600/80 rounded-2xl flex items-center justify-center shadow-lg">
          <Monitor size={24} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Odoo Cafe</h1>
          <p className="text-sm text-primary-400">Customer Display</p>
        </div>
      </div>

      {!currentOrder ? (
        <div className="text-center flex flex-col items-center gap-4 opacity-30">
          <Package size={64} strokeWidth={1} />
          <p className="text-lg font-medium">Waiting for order…</p>
          <p className="text-sm text-slate-400">Your order details will appear here</p>
        </div>
      ) : (
        <div className="w-full max-w-md">
          {/* Payment status banner */}
          <div className={`flex items-center justify-center gap-2 py-3 rounded-2xl font-semibold text-sm mb-6 border
            ${paid
              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25'
              : 'bg-amber-500/10 text-amber-300 border-amber-500/20'}`}>
            {paid ? <CheckCircle2 size={18} /> : <Clock size={18} />}
            {paid ? 'Payment Complete — Thank you!' : 'Payment Pending'}
          </div>

          {/* Order details */}
          <div className="glass-panel p-6 mb-5">
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/6">
              <div>
                <p className="text-sm text-slate-400">Order</p>
                <p className="font-bold text-slate-100 text-lg">#{currentOrder.orderNumber}</p>
              </div>
              {currentOrder.table?.tableNumber && (
                <div className="text-right">
                  <p className="text-xs text-slate-500">Table</p>
                  <p className="font-bold text-primary-400 text-xl">{currentOrder.table.tableNumber}</p>
                </div>
              )}
            </div>

            {/* Items */}
            <div className="flex flex-col gap-3 mb-5">
              {(currentOrder.items || []).map((item, i) => (
                <div key={i} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-primary-600/20 text-primary-400 text-xs font-bold flex items-center justify-center border border-primary-500/20">
                      {item.quantity}×
                    </span>
                    <span className="font-medium text-slate-200">{item.name}</span>
                  </div>
                  <span className="font-semibold text-slate-300">₹{(Number(item.price) * item.quantity).toFixed(0)}</span>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="border-t border-white/6 pt-4 flex flex-col gap-2">
              <div className="flex justify-between text-sm text-slate-400">
                <span>Subtotal</span><span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-slate-400">
                <span>GST (5%)</span><span>₹{tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center mt-2">
                <span className="font-bold text-slate-200">Total</span>
                <span className="text-3xl font-bold text-primary-400">₹{total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-slate-600">Thank you for dining with us!</p>
        </div>
      )}

      {/* Footer */}
      <div className="absolute bottom-6 text-xs text-slate-600">
        Powered by Odoo POS Cafe · Customer Screen
      </div>
    </div>
  );
};

export default CustomerDisplay;
