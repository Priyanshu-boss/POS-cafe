import { useState, useEffect } from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import { ChefHat, CheckCircle2, Clock, Play, Flame, PackageCheck, Archive } from 'lucide-react';
import { API_BASE_URL } from '../config';

const KitchenDisplay = () => {
  const [orders, setOrders] = useState([]);
  const [socket, setSocket] = useState(null);

  const fetchOrders = () => {
    axios.get(`${API_BASE_URL}/api/orders`)
      .then(res => setOrders(Array.isArray(res.data) ? res.data : []))
      .catch(err => console.error("Kitchen fetch error:", err));
  };

  useEffect(() => {
    const s = io(API_BASE_URL);
    setSocket(s);

    fetchOrders();

    s.on('order_added', (newOrder) => {
      if (newOrder && typeof newOrder === 'object') {
        setOrders(prev => Array.isArray(prev) ? [newOrder, ...prev] : [newOrder]);
      }
    });

    s.on('order_status_changed', (updatedOrder) => {
      if (updatedOrder && updatedOrder._id) {
        setOrders(prev => Array.isArray(prev) ? prev.map(o => o._id === updatedOrder._id ? updatedOrder : o) : []);
      }
    });

    return () => s.disconnect();
  }, []);

  const updateStatus = async (orderId, newStatus) => {
    try {
      await axios.put(`${API_BASE_URL}/api/orders/${orderId}`, { kitchenStatus: newStatus });
    } catch (error) {
      console.error(error);
    }
  };

  const columns = [
    { id: 'To Cook', label: 'Incoming Queue', icon: Clock, color: 'rose', glow: 'shadow-[0_0_20px_rgba(244,63,94,0.3)]' },
    { id: 'Preparing', label: 'Active Station', icon: Flame, color: 'amber', glow: 'shadow-[0_0_20px_rgba(245,158,11,0.3)]' },
    { id: 'Ready', label: 'Dispatch Ready', icon: PackageCheck, color: 'emerald', glow: 'shadow-[0_0_20px_rgba(16,185,129,0.3)]' }
  ];

  const currentOrders = Array.isArray(orders) ? orders : [];

  return (
    <div className="h-full flex flex-col font-inter pr-2 pb-6 overflow-hidden">
      <div className="mb-8 flex items-center justify-between">
        <div>
           <h2 className="text-4xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-accent-400 drop-shadow-sm flex items-center gap-4">
              <ChefHat size={36} className="text-primary-500" />
              Kitchen Telemetry
           </h2>
           <p className="text-indigo-300 text-sm mt-2 font-black uppercase tracking-[0.2em] opacity-60">High-Fidelity Operations Stream</p>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-8 overflow-hidden">
        {columns.map(({ id, label, icon: Icon, color, glow }) => {
           const colOrders = currentOrders.filter(o => o?.kitchenStatus === id);
           
           let bgHeaderClass = 'bg-dark-900/60 border-indigo-500/10 text-indigo-400';
           let iconColor = 'text-indigo-400';
           
           if(color === 'rose') { bgHeaderClass = 'bg-rose-500/10 text-rose-400 border-rose-500/20'; iconColor = 'text-rose-400'; }
           if(color === 'amber') { bgHeaderClass = 'bg-amber-500/10 text-amber-400 border-amber-500/20'; iconColor = 'text-amber-400'; }
           if(color === 'emerald') { bgHeaderClass = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'; iconColor = 'text-emerald-400'; }

           return (
             <div key={id} className="glass-panel border-indigo-500/10 rounded-[2.5rem] flex flex-col overflow-hidden relative shadow-[0_20px_50px_rgba(0,0,0,0.5)] bg-dark-900/20 backdrop-blur-2xl">
               <div className={`p-6 font-black uppercase text-xs tracking-[0.3em] flex items-center justify-between border-b ${bgHeaderClass}`}>
                 <div className="flex items-center gap-3">
                    <Icon size={20} className={`${iconColor} ${color === 'amber' ? 'animate-pulse' : ''}`} />
                    {label}
                 </div>
                 <span className={`bg-dark-950 px-4 py-1 rounded-xl border border-white/5 shadow-inner font-black ${iconColor}`}>{colOrders.length}</span>
               </div>
               
               <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5 hidden-scrollbar relative z-10 w-full">
                 {colOrders.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center opacity-10 gap-4 mt-20">
                       <ChefHat size={80} className={iconColor} strokeWidth={1} />
                       <span className="uppercase text-[10px] font-black tracking-[0.5em]">Station Standby</span>
                    </div>
                 ) : (
                    colOrders.map(order => (
                      <div key={order._id} className={`bg-dark-900/60 border border-indigo-500/10 rounded-3xl shadow-2xl p-6 flex flex-col relative group transition-all duration-500 hover:scale-[1.02] hover:-translate-y-1 hover:border-indigo-500/30 ${glow}`}>
                        <div className="absolute top-0 right-0 w-24 h-24 bg-primary-500/5 blur-3xl pointer-events-none rounded-full group-hover:bg-primary-500/10 transition-all"></div>
                        
                        <div className="flex justify-between items-start mb-5 border-b border-indigo-500/10 pb-4 z-10">
                          <div className="flex flex-col gap-1">
                             <span className="font-black text-indigo-50 text-xl tracking-tighter uppercase flex items-center gap-2">
                                <span className={`w-2 h-2 rounded-full ${color === 'rose' ? 'bg-rose-500' : color === 'amber' ? 'bg-amber-500' : 'bg-emerald-500'} animate-pulse`}></span>
                                {order.table ? `Station ${order.table?.tableNumber || '??'}` : 'Takeaway Token'}
                             </span>
                             <span className="text-[10px] text-indigo-500 font-black uppercase tracking-[0.2em]">Ticket UUID: #{order.orderNumber || (order._id ? order._id.substring(18) : 'UNK')}</span>
                          </div>
                          <div className="text-[10px] font-black text-primary-400 bg-primary-500/10 px-3 py-1.5 rounded-xl border border-primary-500/20 shadow-inner flex items-center gap-2 uppercase tracking-widest">
                             <Clock size={12}/> {new Date(order.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </div>
                        </div>
                        
                        <ul className="space-y-4 mb-8 flex-1 z-10">
                          {Array.isArray(order.items) && order.items.map(item => (
                            <li key={item._id} className="flex gap-4 text-sm text-indigo-100 font-bold items-center p-3 bg-dark-950/40 rounded-2xl border border-white/5 transition-all group-hover:border-primary-500/20">
                              <span className="font-black text-dark-950 bg-primary-400 w-7 h-7 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-primary-500/20 text-xs">{item.quantity}</span>
                              <span className="flex-1 tracking-wide uppercase text-xs">{item.name || 'Unknown Protocol'}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="flex gap-3 mt-auto z-10">
                          {id === 'To Cook' && (
                            <button onClick={() => updateStatus(order._id, 'Preparing')} className="bg-gradient-to-r from-amber-500 to-amber-400 text-dark-950 font-black w-full text-[10px] py-4 rounded-2xl uppercase tracking-[0.2em] shadow-[0_0_30px_rgba(245,158,11,0.3)] hover:shadow-[0_0_50px_rgba(245,158,11,0.5)] flex items-center justify-center gap-2 transition-all hover:-translate-y-1">
                               <Play size={14} fill="currentColor" /> Initialize Station
                            </button>
                          )}
                          {id === 'Preparing' && (
                            <button onClick={() => updateStatus(order._id, 'Ready')} className="bg-gradient-to-r from-emerald-500 to-emerald-400 text-dark-950 font-black w-full text-[10px] py-4 rounded-2xl uppercase tracking-[0.2em] shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:shadow-[0_0_50px_rgba(16,185,129,0.5)] flex items-center justify-center gap-2 transition-all hover:-translate-y-1">
                               <CheckCircle2 size={16} strokeWidth={3} /> Mark Deployed
                            </button>
                          )}
                          {id === 'Ready' && (
                            <button onClick={() => updateStatus(order._id, 'Completed')} className="bg-dark-800 border border-indigo-500/20 text-indigo-400 hover:text-white hover:bg-dark-700 font-black w-full text-[10px] py-4 rounded-2xl uppercase tracking-[0.2em] shadow-inner flex items-center justify-center gap-2 transition-all hover:border-emerald-500/30">
                               <Archive size={14} /> Clear Ledger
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
