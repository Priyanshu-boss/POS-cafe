import { useState, useEffect } from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import { CheckCircle2, Flame, Utensils } from 'lucide-react';
import { API_BASE_URL } from '../config';

const CustomerDisplay = () => {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    // Fetch initial active orders
    axios.get(`${API_BASE_URL}/api/orders`)
      .then(res => setOrders(Array.isArray(res.data) ? res.data : []))
      .catch(console.error);

    const s = io(API_BASE_URL);
    s.on('order_added', newOrder => {
      if (newOrder?._id) setOrders(prev => [newOrder, ...prev]);
    });
    s.on('order_status_changed', updated => {
      if (updated?._id) setOrders(prev => prev.map(o => o._id === updated._id ? updated : o));
    });

    return () => s.disconnect();
  }, []);

  // Filter orders for the display board
  const preparingOrders = orders.filter(o => o.kitchenStatus === 'To Cook' || o.kitchenStatus === 'Preparing');
  const readyOrders = orders.filter(o => o.kitchenStatus === 'Ready');

  const OrderTicket = ({ order, isReady }) => (
    <div className={`p-4 rounded-2xl flex items-center justify-center border transition-all duration-300 shadow-sm
      ${isReady ? 'bg-emerald-500/15 border-emerald-500/30 shadow-emerald-500/10' : 'bg-dark-900/60 border-white/6'}`}>
      <h2 className={`font-bold text-4xl lg:text-5xl tracking-tight ${isReady ? 'text-emerald-400' : 'text-slate-200'}`}>
        {order.orderNumber || order._id.slice(-4).toUpperCase()}
      </h2>
    </div>
  );

  return (
    <div className="h-screen w-full bg-dark-950 aurora-bg flex flex-col font-inter p-6 lg:p-8 overflow-hidden">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-primary-600/80 rounded-2xl flex items-center justify-center shadow-lg border border-primary-500/30">
            <Utensils size={28} className="text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight">Odoo Cafe</h1>
            <p className="text-base font-medium text-primary-400">Now Serving</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-dark-900/50 rounded-full border border-white/6 text-sm text-slate-400 shadow-sm">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" /> Live Updating
        </div>
      </div>

      {/* Main Board */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 min-h-0">
        
        {/* Preparing Column */}
        <div className="flex flex-col glass-panel border-amber-500/10 h-full overflow-hidden">
          <div className="p-5 border-b border-white/6 flex items-center justify-between bg-dark-900/40 shrink-0">
            <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-3">
              <Flame size={28} className="text-amber-400 animate-pulse" /> Preparing
            </h2>
            <span className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 font-bold flex items-center justify-center border border-amber-500/20 text-lg">
              {preparingOrders.length}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto p-6">
            {preparingOrders.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center opacity-20 gap-4">
                <Flame size={64} />
                <p className="text-xl font-medium tracking-widest uppercase">No orders</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 auto-rows-max">
                {preparingOrders.map(o => <OrderTicket key={o._id} order={o} isReady={false} />)}
              </div>
            )}
          </div>
        </div>

        {/* Ready Column */}
        <div className="flex flex-col glass-panel border-emerald-500/20 shadow-emerald-900/10 h-full relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent pointer-events-none" />
          <div className="p-5 border-b border-emerald-500/20 flex items-center justify-between bg-emerald-950/20 relative shrink-0">
            <h2 className="text-2xl font-bold text-emerald-400 flex items-center gap-3">
              <CheckCircle2 size={28} /> Please Collect
            </h2>
            <span className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center border border-emerald-500/30 text-lg shadow-lg">
              {readyOrders.length}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto p-6 relative">
            {readyOrders.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center opacity-20 gap-4 text-emerald-100">
                <CheckCircle2 size={64} />
                <p className="text-xl font-medium tracking-widest uppercase">0 Ready</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 auto-rows-max">
                {readyOrders.map(o => <OrderTicket key={o._id} order={o} isReady={true} />)}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDisplay;
