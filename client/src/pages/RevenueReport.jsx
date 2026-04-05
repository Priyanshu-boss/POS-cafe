import { useState, useEffect } from 'react';
import axios from 'axios';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { ArrowLeft, TrendingUp, ShoppingCart, Calendar, DollarSign, Activity, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';

const RevenueReport = () => {
  const [orders, setOrders] = useState([]);
  const [totalRev, setTotalRev] = useState(0);
  const [topProducts, setTopProducts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`${API_BASE_URL}/api/orders`)
      .then(res => {
        const data = Array.isArray(res.data) ? res.data : [];
        setOrders(data);
        
        const total = data.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
        setTotalRev(total);
        
        const itemFreq = {};
        data.forEach(o => {
          if (o && Array.isArray(o.items)) {
            o.items.forEach(i => {
               const name = i.name || 'Unknown Protocol';
               itemFreq[name] = (itemFreq[name] || 0) + (Number(i.quantity) || 1);
            });
          }
        });
        
        const sortedItems = Object.entries(itemFreq)
           .sort((a, b) => b[1] - a[1])
           .slice(0, 5)
           .map(([name, count]) => ({ name, count }));
        setTopProducts(sortedItems);
      })
      .catch(err => console.error("Revenue fetch error:", err));
  }, []);

  const chartData = [
    { name: '10am', revenue: 120 },
    { name: '12pm', revenue: 450 },
    { name: '2pm', revenue: 380 },
    { name: '4pm', revenue: 290 },
    { name: '6pm', revenue: 600 },
    { name: '8pm', revenue: Math.max(850, totalRev) },
    { name: '10pm', revenue: 400 },
  ];

  const COLORS = ['#14b8a6', '#a855f7', '#6366f1', '#f59e0b', '#ec4899'];

  return (
    <div className="h-full flex flex-col pt-0 text-indigo-100 overflow-hidden pr-2 pb-8">
       <div className="flex items-center justify-between mb-8">
          <button onClick={() => navigate(-1)} className="group flex items-center gap-3 text-indigo-400 hover:text-primary-400 transition-all font-black text-[10px] uppercase tracking-[0.2em] bg-dark-900/60 px-4 py-2 rounded-xl border border-indigo-500/10 hover:border-primary-500/30">
            <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> Return to Command Hub
          </button>
          
          <div className="flex items-center gap-2 bg-dark-900/40 px-4 py-2 rounded-xl border border-indigo-500/10 shadow-inner">
             <Calendar size={14} className="text-primary-500" />
             <span className="text-[10px] font-black uppercase tracking-widest text-indigo-300">Session Date: {new Date().toLocaleDateString()}</span>
          </div>
       </div>
       
       <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div className="flex flex-col gap-1">
            <h1 className="text-4xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-accent-400 drop-shadow-sm flex items-center gap-4">
               <Activity size={36} className="text-primary-500 animate-pulse"/>
               Financial Analytics
            </h1>
            <p className="text-indigo-300 text-sm font-medium tracking-wide italic">Real-time revenue telemetry and procurement trends.</p>
          </div>
          <div className="text-right flex flex-col items-end gap-1 bg-dark-900/40 p-6 rounded-3xl border border-indigo-500/10 shadow-[0_10px_30px_rgba(0,0,0,0.3)] min-w-[200px]">
             <span className="text-[10px] font-black text-primary-500 uppercase tracking-[0.3em] flex items-center gap-2">
                <DollarSign size={12}/> Accumulative Income
             </span>
             <span className="text-4xl font-black text-indigo-50 drop-shadow-[0_0_15px_rgba(20,184,166,0.2)]">₹{totalRev.toFixed(2)}</span>
          </div>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 overflow-hidden h-0">
          {/* Main Chart */}
          <div className="lg:col-span-2 glass-panel p-8 shadow-2xl flex flex-col border-indigo-500/10 bg-dark-900/20 backdrop-blur-3xl rounded-[2.5rem]">
             <h3 className="font-black tracking-[0.2em] text-primary-400 uppercase text-[10px] mb-8 flex items-center gap-3">
                <TrendingUp size={16} className="animate-bounce-slow"/> Revenue Trajectory Protocol
             </h3>
             <div className="w-full flex-1 relative min-h-[300px]">
               <div className="absolute inset-0 bg-primary-500/5 blur-[120px] rounded-full pointer-events-none"></div>
               <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={chartData}>
                   <defs>
                     <linearGradient id="colorRevLg" x1="0" y1="0" x2="0" y2="1">
                       <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.5}/>
                       <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
                     </linearGradient>
                   </defs>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e1b4b" opacity={0.3} />
                   <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#818cf8', fontSize: 10, fontWeight: 700}} dy={15} />
                   <YAxis axisLine={false} tickLine={false} tick={{fill: '#818cf8', fontSize: 10, fontWeight: 700}} dx={-15} tickFormatter={val => `₹${val}`} />
                   <Tooltip 
                     contentStyle={{ borderRadius: '20px', border: '1px solid rgba(20,184,166,0.3)', padding: '15px', backgroundColor: 'rgba(12,10,26,0.95)', color: '#f8fafc', backdropFilter: 'blur(10px)', boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.7)' }}
                     itemStyle={{ color: '#2dd4bf', fontWeight: '900', textTransform: 'uppercase', fontSize: '12px' }}
                   />
                   <Area type="monotone" dataKey="revenue" stroke="#2dd4bf" strokeWidth={5} fillOpacity={1} fill="url(#colorRevLg)" style={{ filter: 'drop-shadow(0px 10px 15px rgba(20,184,166,0.3))' }} />
                 </AreaChart>
               </ResponsiveContainer>
             </div>
          </div>

          <div className="flex flex-col gap-8 overflow-hidden h-full">
            {/* Top Products */}
            <div className="glass-panel p-8 shadow-2xl flex flex-col flex-1 border-indigo-500/10 bg-dark-900/20 backdrop-blur-3xl rounded-[2.5rem]">
               <h3 className="font-black tracking-[0.2em] text-accent-400 uppercase text-[10px] mb-6 flex items-center gap-3">
                  <ShoppingCart size={16}/> High-Frequency Procurement
               </h3>
               <div className="flex-1 space-y-4 overflow-y-auto hidden-scrollbar pr-1">
                  {topProducts.length > 0 ? topProducts.map((p, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-dark-950/40 p-4 rounded-2xl border border-indigo-500/5 group hover:border-primary-500/30 transition-all hover:bg-dark-900 shadow-inner">
                       <div className="flex items-center gap-4">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs text-white shadow-lg ${idx === 0 ? 'bg-primary-500' : 'bg-dark-800 border border-white/5'}`}>{idx + 1}</div>
                          <span className="font-black text-indigo-100 text-xs uppercase tracking-widest group-hover:text-primary-400 transition-colors">{p.name || 'Unknown Protocol'}</span>
                       </div>
                       <span className={`font-black text-[10px] tracking-widest uppercase px-3 py-1.5 rounded-xl border ${idx === 0 ? 'bg-primary-500/10 text-primary-400 border-primary-500/20' : 'bg-dark-950/50 text-indigo-500 border-indigo-500/10'}`}>{p.count} Units</span>
                    </div>
                  )) : (
                     <div className="flex-1 flex flex-col items-center justify-center h-40 opacity-20 grayscale scale-75">
                        <ShoppingCart size={64} />
                        <span className="text-[10px] font-black uppercase tracking-widest mt-4">Static Stream</span>
                     </div>
                  )}
               </div>
            </div>

            {/* Recent Mini Log */}
            <div className="glass-panel p-8 shadow-2xl flex-1 overflow-hidden flex flex-col border-indigo-500/10 bg-dark-900/20 backdrop-blur-3xl rounded-[2.5rem] relative">
               <div className="absolute top-0 right-0 w-24 h-24 bg-accent-500/10 blur-3xl rounded-full"></div>
               <h3 className="font-black tracking-[0.2em] text-indigo-400 uppercase text-[10px] mb-6 flex items-center justify-between">
                  Latest Transactions <ChevronRight size={14} className="text-indigo-600" />
               </h3>
               <div className="flex-1 overflow-y-auto hidden-scrollbar">
                  <div className="space-y-3">
                     {orders.length > 0 ? orders.slice().reverse().slice(0, 10).map(o => (
                       <div key={o._id} className="flex justify-between items-center p-4 bg-dark-950/60 hover:bg-dark-900 rounded-2xl border border-indigo-500/5 group transition-all">
                          <div className="flex flex-col gap-1.5">
                             <div className="flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-primary-500"></div>
                                <span className="font-black text-indigo-100 text-[11px] tracking-tighter uppercase font-mono">#{(o.orderNumber || o._id || '0000').toString().slice(-6)}</span>
                             </div>
                             <span className="text-[9px] font-bold text-indigo-500 uppercase tracking-widest ml-3.5">{new Date(o.createdAt).toLocaleTimeString()}</span>
                          </div>
                          <div className="flex flex-col items-end gap-1.5">
                             <span className="text-sm font-black text-emerald-400 drop-shadow-[0_0_10px_rgba(52,211,153,0.3)] group-hover:scale-110 transition-transform">₹{(Number(o.totalAmount) || 0).toFixed(2)}</span>
                             <span className="bg-emerald-500/10 text-emerald-500 text-[8px] uppercase font-black tracking-widest px-2 py-0.5 rounded border border-emerald-500/10">
                                {o.paymentMethod || 'Credit'}
                             </span>
                          </div>
                       </div>
                     )) : (
                        <div className="text-center py-10 text-indigo-500/20 text-[10px] font-black uppercase tracking-widest italic animate-pulse">Awaiting incoming telemetry...</div>
                     )}
                  </div>
               </div>
            </div>
         </div>
       </div>
    </div>
  );
};

export default RevenueReport;
