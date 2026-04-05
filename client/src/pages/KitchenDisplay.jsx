import { useState, useEffect } from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import { ChefHat, CheckCircle2, Clock, Play, Flame, PackageCheck, Archive } from 'lucide-react';
import { API_BASE_URL } from '../config';

const KitchenDisplay = () => {
  const [orders, setOrders] = useState([]);

  const fetchOrders = () => {
    axios.get(`${API_BASE_URL}/api/orders`)
      .then(res => setOrders(Array.isArray(res.data) ? res.data : []))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    const s = io(API_BASE_URL);
    fetchOrders();
    s.on('order_added',         newOrder     => { if (newOrder?._id) setOrders(prev => [newOrder, ...prev]); });
    s.on('order_status_changed', updated     => { if (updated?._id)  setOrders(prev => prev.map(o => o._id === updated._id ? updated : o)); });
    return () => s.disconnect();
  }, []);

  const updateStatus = async (id, status) => {
    try { await axios.put(`${API_BASE_URL}/api/orders/${id}`, { kitchenStatus: status }); }
    catch (e) { console.error(e); }
  };

  const columns = [
    {
      id: 'To Cook', label: 'Queue', icon: Clock,
      headerCls: 'text-rose-300 bg-rose-500/8 border-rose-500/15',
      dotCls: 'bg-rose-400',
    },
    {
      id: 'Preparing', label: 'Cooking', icon: Flame,
      headerCls: 'text-amber-300 bg-amber-500/8 border-amber-500/15',
      dotCls: 'bg-amber-400',
    },
    {
      id: 'Ready', label: 'Ready', icon: PackageCheck,
      headerCls: 'text-emerald-300 bg-emerald-500/8 border-emerald-500/15',
      dotCls: 'bg-emerald-400',
    },
  ];

  return (
    <div className="h-full flex flex-col pb-6 overflow-hidden">
      {/* Header */}
      <div className="mb-5">
        <h2 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
          <ChefHat size={20} className="text-primary-400" /> Kitchen Display
        </h2>
        <p className="text-sm text-slate-400 mt-0.5">Live order management</p>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 overflow-hidden">
        {columns.map(({ id, label, icon: Icon, headerCls, dotCls }) => {
          const colOrders = orders.filter(o => o?.kitchenStatus === id);

          return (
            <div key={id} className="glass-panel flex flex-col overflow-hidden">
              {/* Column header */}
              <div className={`flex items-center justify-between px-4 py-3 border-b ${headerCls}`}>
                <div className="flex items-center gap-2">
                  <Icon size={15} className={id === 'Preparing' ? 'animate-pulse' : ''} />
                  <span className="text-sm font-semibold">{label}</span>
                </div>
                <span className="text-xs font-bold bg-dark-950/60 px-2.5 py-0.5 rounded-full border border-white/8">
                  {colOrders.length}
                </span>
              </div>

              {/* Orders */}
              <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-3">
                {colOrders.length === 0 ? (
                  <div className="flex flex-col items-center justify-center flex-1 opacity-15 gap-3 py-16">
                    <ChefHat size={48} strokeWidth={1} />
                    <span className="text-xs font-medium uppercase tracking-wider">No orders</span>
                  </div>
                ) : (
                  colOrders.map(order => (
                    <div key={order._id}
                      className="bg-dark-900/60 border border-white/6 rounded-2xl p-4 flex flex-col gap-3
                        hover:border-white/12 transition-all duration-200">

                      {/* Order header */}
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${dotCls} ${id === 'Preparing' ? 'animate-pulse' : ''}`} />
                            <span className="font-semibold text-slate-100 text-sm">
                              {order.table ? `Table ${order.table?.tableNumber || '?'}` : 'Takeaway'}
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-500 mt-0.5 block">
                            #{order._id?.slice(-6).toUpperCase()}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400 bg-dark-800/60 px-2 py-1 rounded-lg border border-white/5">
                          <Clock size={11} />
                          {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>

                      {/* Items */}
                      <ul className="flex flex-col gap-1.5">
                        {(order.items || []).map(item => (
                          <li key={item._id} className="flex items-center gap-2.5 text-sm text-slate-300 p-2 bg-dark-800/40 rounded-lg border border-white/4">
                            <span className="w-6 h-6 rounded-md bg-primary-600/70 text-white text-xs flex items-center justify-center font-bold shrink-0">
                              {item.quantity}
                            </span>
                            <span className="font-medium">{item.name || 'Unknown'}</span>
                          </li>
                        ))}
                      </ul>

                      {/* Action button */}
                      <div className="mt-1">
                        {id === 'To Cook' && (
                          <button onClick={() => updateStatus(order._id, 'Preparing')}
                            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold
                              bg-amber-500/15 text-amber-300 border border-amber-500/25 hover:bg-amber-500/25 transition-all">
                            <Play size={13} fill="currentColor" /> Start Cooking
                          </button>
                        )}
                        {id === 'Preparing' && (
                          <button onClick={() => updateStatus(order._id, 'Ready')}
                            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold
                              bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 hover:bg-emerald-500/25 transition-all">
                            <CheckCircle2 size={14} /> Mark Ready
                          </button>
                        )}
                        {id === 'Ready' && (
                          <button onClick={() => updateStatus(order._id, 'Completed')}
                            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold
                              bg-dark-800/60 text-slate-400 border border-white/8 hover:bg-dark-700/60 hover:text-slate-200 transition-all">
                            <Archive size={13} /> Complete & Clear
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default KitchenDisplay;
