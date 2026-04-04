import { useState, useEffect } from 'react';
import axios from 'axios';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowLeft, TrendingUp, ShoppingCart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const RevenueReport = () => {
  const [orders, setOrders] = useState([]);
  const [totalRev, setTotalRev] = useState(0);
  const [topProducts, setTopProducts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('http://localhost:5000/api/orders')
      .then(res => {
        setOrders(res.data);
        setTotalRev(res.data.reduce((sum, o) => sum + o.totalAmount, 0));
        
        const itemFreq = {};
        res.data.forEach(o => {
          o.items.forEach(i => {
             const name = i.name || 'Unknown';
             itemFreq[name] = (itemFreq[name] || 0) + i.quantity;
          });
        });
        const sortedItems = Object.entries(itemFreq)
           .sort((a, b) => b[1] - a[1])
           .slice(0, 5)
           .map(([name, count]) => ({ name, count }));
        setTopProducts(sortedItems);
      })
      .catch(console.error);
  }, []);

  const chartData = [
    { name: '10am', revenue: 120 },
    { name: '12pm', revenue: 450 },
    { name: '2pm', revenue: 380 },
    { name: '4pm', revenue: 290 },
    { name: '6pm', revenue: 600 },
    { name: '8pm', revenue: Math.max(850, totalRev) },
  ];

  return (
    <div className="h-full flex flex-col pt-2 text-slate-200 overflow-auto pr-2 pb-4">
       <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 hover:text-primary-500 mb-4 transition-colors w-max font-bold text-sm uppercase tracking-wider">
          <ArrowLeft size={16} /> Back
       </button>
       
       <div className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-slate-100">Revenue Insights</h1>
            <p className="text-slate-400 text-sm mt-1 font-medium">Detailed daily financial and sales metrics.</p>
          </div>
          <div className="text-right">
             <span className="text-sm font-bold text-emerald-400/80 uppercase tracking-widest block">Total Income</span>
             <span className="text-4xl font-black text-emerald-400">${totalRev.toFixed(2)}</span>
          </div>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-[400px]">
         <div className="lg:col-span-2 glass-panel p-6 shadow-xl flex flex-col">
            <h3 className="font-bold tracking-widest text-primary-400 uppercase text-xs mb-6 flex items-center gap-2">
               <TrendingUp size={16}/> Revenue Trajectory
            </h3>
            <div className="w-full flex-1 min-h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorRevLg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dx={-10} tickFormatter={val => `$${val}`} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: '1px solid #1e293b', padding: '12px', backgroundColor: '#0f172a', color: '#f8fafc', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}
                    itemStyle={{ color: '#10b981', fontWeight: 'bold' }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={4} fillOpacity={1} fill="url(#colorRevLg)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
         </div>

         <div className="flex flex-col gap-6">
           {/* Most Bought Items specific to Revenue view */}
           <div className="glass-panel p-6 shadow-xl flex flex-col flex-1">
              <h3 className="font-bold tracking-widest text-rose-400 uppercase text-xs mb-4 flex items-center gap-2">
                 <ShoppingCart size={16}/> Most Sold Products
              </h3>
              <div className="flex-1 space-y-3">
                 {topProducts.map((p, idx) => (
                   <div key={idx} className="flex justify-between items-center bg-dark-900/50 p-3 rounded-xl border border-slate-700/30 group hover:border-slate-600 transition-colors">
                      <div className="flex flex-col">
                         <span className="font-bold text-slate-200 text-sm group-hover:text-primary-400 transition-colors">{p.name}</span>
                      </div>
                      <span className="font-black text-rose-400 bg-rose-500/10 px-3 py-1.5 rounded-lg text-sm">{p.count} units</span>
                   </div>
                 ))}
                 {topProducts.length === 0 && <div className="text-slate-500 text-sm text-center py-4">No data yet.</div>}
              </div>
           </div>

           <div className="glass-panel p-6 shadow-xl flex-1 overflow-hidden flex flex-col">
              <h3 className="font-bold tracking-widest text-slate-400 uppercase text-xs mb-4">Transaction Log</h3>
              <div className="flex-1 overflow-y-auto hidden-scrollbar">
                 <div className="space-y-2">
                    {orders.slice().reverse().map(o => (
                      <div key={o._id} className="flex justify-between items-center p-3 bg-dark-900/30 hover:bg-dark-900/80 rounded-xl border border-slate-700/50 transition-colors">
                         <div className="flex flex-col gap-1">
                            <span className="font-bold text-slate-300 text-xs">{(o.orderNumber || o._id).slice(-6).toUpperCase()}</span>
                            <span className="text-[10px] text-slate-500">{new Date(o.createdAt).toLocaleTimeString()}</span>
                         </div>
                         <div className="flex flex-col items-end gap-1">
                            <span className="text-sm font-black text-emerald-400">${o.totalAmount.toFixed(2)}</span>
                            <span className="bg-dark-800 border-none text-slate-400 text-[9px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-md">
                               {o.paymentMethod}
                            </span>
                         </div>
                      </div>
                    ))}
                    {orders.length === 0 && <div className="text-slate-500 text-sm text-center py-4">No transactions today.</div>}
                 </div>
              </div>
           </div>
         </div>
       </div>
    </div>
  );
};

export default RevenueReport;;
