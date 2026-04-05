import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import io from 'socket.io-client';
import { Clock, CheckCircle, ChefHat, PackageCheck, Info, Sparkles, Activity } from 'lucide-react';
import { API_BASE_URL } from '../config';

const OrderTracking = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('id');
  const [order, setOrder] = useState(null);
  const [eta, setEta] = useState(0);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!orderId) return;

    const calculateEta = (currentOrder, allOrders) => {
      if (!currentOrder || !Array.isArray(allOrders)) return;
      
      if (['Ready', 'Completed', 'Served', 'Delivered'].includes(currentOrder.kitchenStatus)) {
        setEta(0);
        return;
      }

      const activeBacklog = allOrders.filter(o => 
        o && ['To Cook', 'Preparing'].includes(o.kitchenStatus) &&
        new Date(o.createdAt) <= new Date(currentOrder.createdAt)
      );

      let totalMinutes = 0;
      activeBacklog.forEach(o => {
        if (o && Array.isArray(o.items)) {
          o.items.forEach(item => {
            const cat = item.product?.category || item.category || 'Main Course';
            const qty = Number(item.quantity) || 1;
            
            let prepTime = 5; // Default
            if (cat === 'Beverages' || cat === 'Cafe') prepTime = 3;
            if (cat === 'Snacks') prepTime = 4;
            if (cat === 'Dessert') prepTime = 4;
            if (cat === 'Main Course' || cat === 'Indian') prepTime = 8;
            
            totalMinutes += (prepTime * qty);
          });
        }
      });

      const concurrentEffortTime = Math.ceil(totalMinutes / 2.5); // Capacity factor
      setEta(concurrentEffortTime < 1 ? 2 : concurrentEffortTime);
    };

    const fetchOrderData = async () => {
      try {
        const orderRes = await axios.get(`${API_BASE_URL}/api/orders`);
        const allOrders = Array.isArray(orderRes.data) ? orderRes.data : [];
        const currentOrder = allOrders.find(o => o._id === orderId);
        
        if (currentOrder) {
          setOrder(currentOrder);
          calculateEta(currentOrder, allOrders);
        }
      } catch (error) {
        console.error("Tracking Fetch Error:", error);
      }
    };

    const s = io(API_BASE_URL);
    setSocket(s);

    fetchOrderData();

    s.on('order_status_changed', (updatedOrder) => {
      if (updatedOrder && updatedOrder._id === orderId) {
        setOrder(updatedOrder);
      }
      fetchOrderData();
    });

    return () => s.disconnect();
  }, [orderId]);

  if (!order) {
    return (
      <div className="min-h-screen bg-dark-950 flex flex-col items-center justify-center p-6 text-center">
         <div className="relative mb-8">
            <div className="w-20 h-20 border-4 border-primary-500/10 border-t-primary-500 rounded-full animate-spin"></div>
            <Activity className="absolute inset-0 m-auto text-primary-500 animate-pulse" size={24} />
         </div>
         <div className="flex flex-col gap-2">
            <h2 className="text-2xl font-black text-indigo-50 uppercase tracking-widest">Scanning Grid</h2>
            <p className="text-indigo-400 text-xs font-bold uppercase tracking-[0.3em] opacity-40">Synchronizing with Terminal Hub...</p>
         </div>
      </div>
    );
  }

  const steps = ['To Cook', 'Preparing', 'Ready'];
  const currentStepIdx = steps.indexOf(order.kitchenStatus);

  return (
    <div className="min-h-screen bg-dark-950 flex flex-col items-center p-6 text-indigo-100 font-inter relative overflow-x-hidden">
       {/* Background Grid & Aurora */}
       <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none"></div>
       <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-primary-500/5 rounded-full blur-[140px] pointer-events-none"></div>

       <div className="w-full max-w-lg mt-12 mb-10 relative z-10 animate-in fade-in slide-in-from-top-4 duration-700">
           <div className="bg-dark-900/60 backdrop-blur-xl border border-indigo-500/20 px-8 py-3 rounded-2xl flex items-center justify-between shadow-2xl">
               <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary-500 animate-ping"></div>
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-300">Live Ticket Stream</span>
               </div>
               <span className="text-xs font-black text-primary-400 uppercase tracking-widest bg-primary-500/10 px-3 py-1 rounded-lg border border-primary-500/20 shadow-inner">ID: #{order.orderNumber || (order._id ? order._id.slice(-6) : 'UNK')}</span>
           </div>
       </div>

       <div className="w-full max-w-lg glass-panel bg-dark-900/10 backdrop-blur-3xl p-10 rounded-[3rem] shadow-[0_30px_70px_rgba(0,0,0,0.7)] border-indigo-500/10 relative z-10 overflow-hidden group">
          <div className="absolute top-0 right-0 w-48 h-48 bg-primary-500/5 blur-[80px] rounded-full group-hover:bg-primary-500/10 transition-all duration-1000"></div>
          
          <div className="flex flex-col items-center mb-16 text-center relative z-10">
             <h1 className="text-5xl font-black tracking-tighter text-indigo-50 mb-3 drop-shadow-2xl">Operational Status</h1>
             <p className="text-indigo-500 font-black uppercase tracking-[0.4em] text-[9px] opacity-60">Sequence Deployment Protocol 7-Beta</p>
             
             {eta > 0 ? (
                <div className="mt-12 flex flex-col items-center animate-in zoom-in duration-700">
                    <div className="w-40 h-40 rounded-full border-4 border-indigo-500/5 flex items-center justify-center relative bg-dark-900/40 shadow-[inner_0_0_40px_rgba(20,184,166,0.05),0_20px_50px_rgba(0,0,0,0.4)] transition-all group-hover:border-primary-500/20">
                       <Clock className="absolute text-primary-500/10 w-full h-full p-8 stroke-[0.5] animate-spin-slow" />
                       <div className="flex flex-col items-center z-10">
                          <span className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-accent-400 drop-shadow-[0_0_25px_rgba(20,184,166,0.5)] tabular-nums">{eta}</span>
                          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-600 mt-[-4px]">Minutes</span>
                       </div>
                    </div>
                    <div className="mt-8 flex items-center gap-3 bg-primary-500/10 border border-primary-500/20 px-5 py-2 rounded-2xl shadow-lg">
                       <div className="w-1.5 h-1.5 rounded-full bg-primary-400 animate-pulse"></div>
                       <span className="font-black text-primary-400 uppercase tracking-widest text-[10px]">Estimated Deployment Time</span>
                    </div>
                </div>
             ) : (
                <div className="mt-12 flex flex-col items-center animate-in zoom-in duration-700">
                    <div className="w-40 h-40 rounded-full bg-emerald-500/5 border-4 border-emerald-500/30 flex items-center justify-center shadow-[0_0_60px_rgba(16,185,129,0.3),inset_0_0_30px_rgba(16,185,129,0.1)] relative group-hover:border-emerald-500/50 transition-all">
                       <div className="absolute inset-0 bg-emerald-500/20 rounded-full animate-ping opacity-10"></div>
                       <PackageCheck className="text-emerald-400 drop-shadow-[0_0_20px_rgba(16,185,129,0.5)]" size={72} />
                    </div>
                    <div className="mt-8 bg-emerald-500/10 px-6 py-2.5 rounded-2xl border border-emerald-500/30 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                       <span className="font-black text-emerald-400 uppercase tracking-[0.2em] text-xs">Ready for Dispatch</span>
                    </div>
                </div>
             )}
          </div>

          <div className="relative mb-14 px-8">
             <div className="absolute top-1/2 left-8 right-8 h-[2px] bg-indigo-500/10 -translate-y-1/2 rounded-full z-0"></div>
             
             <div className="absolute top-1/2 left-8 h-[2px] bg-gradient-to-r from-primary-500 via-accent-500 to-primary-500 -translate-y-1/2 rounded-full z-0 transition-all duration-1500 shadow-[0_0_20px_rgba(168,85,247,0.6)]" 
                  style={{ width: `calc(${(currentStepIdx < 0 ? 0 : currentStepIdx) / 2 * 100}% - 0rem)` }}></div>

             <div className="flex justify-between relative z-10 w-full font-black">
                
                {/* Node 1 */}
                <div className="flex flex-col items-center gap-4 transition-all duration-500">
                   <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-700 border-2 rotate-45 ${currentStepIdx >= 0 ? 'bg-dark-900 border-primary-500 text-primary-400 shadow-[0_0_30px_rgba(20,184,166,0.4)]' : 'bg-dark-950 border-white/5 text-indigo-900/40'}`}>
                      <CheckCircle size={20} className="-rotate-45" />
                   </div>
                   <span className={`text-[9px] uppercase tracking-[0.2em] mt-2 ${currentStepIdx >= 0 ? 'text-primary-300 drop-shadow-[0_0_10px_rgba(20,184,166,0.3)]' : 'text-indigo-800/40'}`}>Logged</span>
                </div>

                {/* Node 2 */}
                <div className="flex flex-col items-center gap-4 transition-all duration-500">
                   <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-700 border-2 rotate-45 ${currentStepIdx >= 1 ? 'bg-dark-900 border-accent-500 text-accent-400 shadow-[0_0_30px_rgba(168,85,247,0.4)]' : 'bg-dark-950 border-white/5 text-indigo-900/40'}`}>
                      <ChefHat size={20} className="-rotate-45" />
                   </div>
                   <span className={`text-[9px] uppercase tracking-[0.2em] mt-2 ${currentStepIdx >= 1 ? 'text-accent-300 drop-shadow-[0_0_10px_rgba(168,85,247,0.3)]' : 'text-indigo-800/40'}`}>Prep</span>
                </div>

                {/* Node 3 */}
                <div className="flex flex-col items-center gap-4 transition-all duration-500">
                   <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-700 border-2 rotate-45 ${currentStepIdx >= 2 ? 'bg-dark-900 border-emerald-500 text-emerald-400 shadow-[0_0_40px_rgba(16,185,129,0.5)]' : 'bg-dark-950 border-white/5 text-indigo-900/40'}`}>
                      <Sparkles size={20} className={`-rotate-45 ${currentStepIdx >= 2 ? "animate-pulse" : ""}`} />
                   </div>
                   <span className={`text-[9px] uppercase tracking-[0.2em] mt-2 ${currentStepIdx >= 2 ? 'text-emerald-400 drop-shadow-[0_0_10px_rgba(16,185,129,0.3)]' : 'text-indigo-800/40'}`}>Final</span>
                </div>

             </div>
          </div>

          <div className="mt-16 border-t border-indigo-500/10 pt-10 relative">
             <div className="absolute top-0 left-12 -translate-y-1/2 bg-[#0a071a] px-5 py-1 rounded-full border border-indigo-500/20 text-[9px] font-black text-indigo-500 uppercase tracking-[0.4em] shadow-2xl">Payload Components</div>
             
             <ul className="space-y-4">
               {Array.isArray(order.items) && order.items.map((item, idx) => (
                 <li key={item._id || idx} className="flex justify-between items-center text-xs p-5 bg-dark-950/40 rounded-3xl border border-white/5 shadow-inner group/item hover:border-primary-500/20 transition-all">
                   <div className="flex items-center gap-5">
                      <div className="w-8 h-8 rounded-xl bg-dark-900 border border-primary-500/20 flex items-center justify-center font-black text-primary-400 text-xs shadow-lg group-hover/item:bg-primary-500 group-hover/item:text-dark-950 transition-all">
                         {item.quantity}
                      </div>
                      <span className="text-indigo-50 font-black tracking-widest uppercase text-[10px] group-hover/item:text-primary-300 transition-colors">{item.name || 'Unknown Protocol'}</span>
                   </div>
                   <span className="text-primary-400 font-black tracking-tighter text-sm tabular-nums">₹{(Number(item.price) || 0).toFixed(2)}</span>
                 </li>
               ))}
             </ul>
             
             <div className="flex justify-between items-center mt-10 pt-8 border-t border-indigo-500/10">
               <span className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.3em]">Total Terminal Credit</span>
               <div className="flex flex-col items-end">
                  <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-accent-400 drop-shadow-[0_0_20px_rgba(20,184,166,0.3)] tabular-nums">₹{(Number(order.totalAmount) || 0).toFixed(2)}</span>
                  <span className="text-[8px] font-black text-indigo-700 uppercase tracking-[0.2em] mt-1">Verified {order.paymentMethod || 'Credit Transaction'}</span>
               </div>
             </div>
          </div>
       </div>

       <div className="mt-12 text-indigo-700/30 font-black text-[9px] uppercase tracking-[0.8em] animate-pulse flex flex-col items-center gap-4">
          <span>Odoo Cafe Operational Network</span>
          <div className="flex gap-2">
             <div className="w-1 h-1 rounded-full bg-current"></div>
             <div className="w-1 h-1 rounded-full bg-current opacity-60"></div>
             <div className="w-1 h-1 rounded-full bg-current opacity-30"></div>
          </div>
       </div>
    </div>
  );
};

export default OrderTracking;
