import { useState, useEffect } from 'react';
import axios from 'axios';
import { ArrowLeft, ChefHat, CheckCircle2, ChevronRight, Search, Calendar, Filter, FileText, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`${API_BASE_URL}/api/orders`)
      .then(res => setOrders(Array.isArray(res.data) ? res.data : []))
      .catch(err => console.error("OrderHistory fetch error:", err));
  }, []);

  const sortedOrders = [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const filteredOrders = sortedOrders.filter(o => {
    if (!searchTerm) return true;
    const term = searchTerm.toString().toLowerCase();
    const orderMatch = o?.orderNumber ? o.orderNumber.toString().toLowerCase().includes(term) : false;
    const tableMatch = o?.table?.tableNumber ? o.table.tableNumber.toString().toLowerCase().includes(term) : false;
    const amountMatch = o?.totalAmount ? o.totalAmount.toString().includes(term) : false;
    return orderMatch || tableMatch || amountMatch;
  });

  return (
    <div className="h-full flex flex-col pt-0 text-indigo-100 pr-2 pb-6 overflow-hidden">
       <div className="flex items-center justify-between mb-8">
          <button onClick={() => navigate(-1)} className="group flex items-center gap-3 text-indigo-400 hover:text-primary-400 transition-all font-black text-[10px] uppercase tracking-[0.2em] bg-dark-900/60 px-4 py-2 rounded-xl border border-indigo-500/10 hover:border-primary-500/30">
            <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> Back to Terminal Hub
          </button>
          
          <div className="flex items-center gap-2">
             <button className="p-2.5 bg-dark-900/60 border border-indigo-500/10 rounded-xl text-indigo-400 hover:text-primary-400 hover:border-primary-500/30 transition-all">
                <Download size={18} />
             </button>
          </div>
       </div>
       
       <div className="mb-8 flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
          <div className="flex flex-col gap-1">
            <h1 className="text-4xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-accent-400 drop-shadow-sm flex items-center gap-3">
               <FileText size={32} className="text-primary-500"/>
               System Ledger
            </h1>
            <p className="text-indigo-300 text-sm font-medium tracking-wide italic">Cryptographically logged chronological session history.</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
             <div className="relative flex-1 lg:w-80 group">
               <Search className="absolute left-4 top-3 text-indigo-500/50 group-focus-within:text-primary-400 transition-colors" size={18} />
               <input 
                 type="text" 
                 placeholder="Search Reference, Table or Amount..." 
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
                 className="w-full bg-dark-900/40 border border-indigo-500/10 rounded-2xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-primary-500/50 focus:ring-4 focus:ring-primary-500/5 text-indigo-100 shadow-inner transition-all"
               />
             </div>
             
             <button className="flex items-center gap-2 bg-dark-900/60 border border-indigo-500/10 rounded-2xl px-4 py-3 text-sm text-indigo-300 shadow-inner hover:text-indigo-100 hover:border-indigo-500/30 transition-all">
               <Calendar size={18} className="text-indigo-500" />
               <span className="font-bold uppercase tracking-widest text-[10px]">Today</span>
             </button>
             
             <button className="bg-dark-900/60 border border-indigo-500/10 rounded-2xl p-3 text-indigo-400 hover:text-primary-400 hover:border-primary-500/50 transition-all shadow-inner">
                <Filter size={18} />
             </button>
          </div>
       </div>

       <div className="glass-panel flex-1 overflow-hidden flex flex-col p-0 border border-indigo-500/10 shadow-[0_30px_60px_rgba(0,0,0,0.7)] rounded-[2.5rem] relative bg-dark-900/20 backdrop-blur-xl">
          <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-primary-500/5 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>
          <div className="absolute bottom-0 left-1/4 w-[500px] h-[500px] bg-accent-500/5 rounded-full blur-[120px] pointer-events-none animate-pulse" style={{animationDelay: '1s'}}></div>

          <div className="flex-1 overflow-y-auto w-full relative z-10 hidden-scrollbar">
             <table className="w-full text-left whitespace-nowrap">
                <thead className="text-[10px] text-indigo-400 uppercase font-black tracking-[0.3em] bg-dark-950/80 backdrop-blur-3xl sticky top-0 shadow-[0_10px_30px_rgba(0,0,0,0.5)] z-20 border-b border-indigo-500/20">
                   <tr>
                      <th className="px-8 py-6 font-black">Timeline</th>
                      <th className="px-8 py-6 font-black">Receipt UUID</th>
                      <th className="px-8 py-6 font-black">Destination</th>
                      <th className="px-8 py-6 font-black">Processor</th>
                      <th className="px-8 py-6 font-black">Credit Total</th>
                      <th className="px-8 py-6 font-black text-center">Status Protocol</th>
                      <th className="px-8 py-6"></th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-indigo-500/5 font-inter">
                   {filteredOrders.length > 0 ? (
                     filteredOrders.map((o, i) => (
                       <tr key={o._id} className="hover:bg-primary-500/5 transition-all duration-300 group cursor-pointer border-l-4 border-l-transparent hover:border-l-primary-500">
                          <td className="px-8 py-5 text-sm">
                             <div className="flex flex-col">
                                <span className="text-indigo-100 font-bold tracking-tight">{new Date(o.createdAt).toLocaleDateString()}</span>
                                <span className="text-indigo-500 text-[10px] font-black uppercase tracking-widest">{new Date(o.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                             </div>
                          </td>
                          <td className="px-8 py-5">
                             <div className="flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-primary-500 animate-pulse"></div>
                                <span className="font-mono font-black text-indigo-100 tracking-tighter text-base">#{o.orderNumber || (o._id ? o._id.substring(18) : '000000')}</span>
                             </div>
                          </td>
                          <td className="px-8 py-5 text-sm text-indigo-200">
                             <div className="flex items-center gap-3">
                               <div className="w-8 h-8 rounded-xl bg-dark-800 border border-indigo-500/20 flex items-center justify-center text-[10px] font-black text-indigo-400 shadow-inner group-hover:border-primary-500/30 group-hover:text-primary-400 transition-colors">
                                  {o.table ? 'STN' : 'WLI'}
                               </div>
                               <span className="font-bold tracking-wide">{o.table ? `Station ${o.table?.tableNumber}` : 'Direct Walk-in Takeaway'}</span>
                             </div>
                          </td>
                          <td className="px-8 py-5 text-xs text-indigo-400 font-black tracking-widest uppercase">
                             System Admin
                          </td>
                          <td className="px-8 py-5 px-8">
                             <div className="flex flex-col">
                                <span className="font-black text-primary-400 text-lg">₹{(Number(o.totalAmount) || 0).toFixed(2)}</span>
                                <span className="text-[9px] text-indigo-500 font-bold uppercase tracking-widest">{o.paymentMethod || 'Credit Transaction'}</span>
                             </div>
                          </td>
                          <td className="px-8 py-5">
                             <div className="flex justify-center">
                               {o.kitchenStatus === 'Completed' || o.kitchenStatus === 'Ready' || o.kitchenStatus === 'Served' ? (
                                  <div className="flex items-center gap-2 text-emerald-400 text-[9px] font-black uppercase tracking-[0.2em] bg-emerald-500/10 px-4 py-1.5 rounded-full border border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.15)] group-hover:shadow-[0_0_30px_rgba(16,185,129,0.3)] transition-all">
                                     <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div> {o.kitchenStatus}
                                  </div>
                               ) : (
                                  <div className="flex items-center gap-2 text-accent-400 text-[9px] font-black uppercase tracking-[0.2em] bg-accent-500/10 px-4 py-1.5 rounded-full border border-accent-500/20 shadow-[0_0_20px_rgba(168,85,247,0.15)] group-hover:shadow-[0_0_30px_rgba(168,85,247,0.3)] transition-all">
                                     <ChefHat size={12} className="animate-bounce" /> {o.kitchenStatus || 'IN_TRANSIT'}
                                  </div>
                               )}
                             </div>
                          </td>
                          <td className="px-8 py-5 text-right">
                             <button className="text-indigo-500 group-hover:text-primary-400 bg-dark-950 p-3 rounded-2xl transition-all border border-transparent group-hover:border-primary-500/30 shadow-inner group-hover:scale-110">
                                <ChevronRight size={18} />
                             </button>
                          </td>
                       </tr>
                     ))
                   ) : (
                      <tr>
                        <td colSpan="7" className="py-32">
                           <div className="flex flex-col items-center justify-center text-indigo-600/30 gap-4 grayscale opacity-40">
                               <div className="p-8 border-2 border-dashed border-indigo-500/10 rounded-full animate-pulse">
                                  <Search size={64} strokeWidth={1} />
                               </div>
                               <div className="flex flex-col items-center gap-1">
                                  <p className="font-black uppercase tracking-[0.4em] text-[10px]">Zero Record Matches</p>
                                  <p className="font-bold text-[9px] uppercase tracking-widest opacity-60">System Ledger Search resulted in 0 hits</p>
                               </div>
                           </div>
                        </td>
                      </tr>
                   )}
                </tbody>
             </table>
          </div>
          
          <div className="bg-dark-950/90 backdrop-blur-3xl border-t border-indigo-500/10 p-6 flex justify-between items-center text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] z-20">
             <div className="flex items-center gap-3">
                <span className="bg-dark-900 border border-indigo-500/20 text-primary-400 font-black px-4 py-2 rounded-xl shadow-inner">Ledger Uptime 99.98%</span>
                <span className="opacity-40">{filteredOrders.length} Verified Entries Found</span>
             </div>
             <div className="flex items-center gap-4">
                <button className="px-4 py-2 rounded-xl bg-dark-900 border border-indigo-500/10 hover:border-primary-500/30 hover:text-primary-400 transition-all font-black uppercase tracking-widest text-[9px] shadow-sm">Previous</button>
                <div className="flex gap-2">
                   <button className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 text-white flex items-center justify-center shadow-lg shadow-primary-500/20 font-black">1</button>
                </div>
                <button className="px-4 py-2 rounded-xl bg-dark-900 border border-indigo-500/10 hover:border-primary-500/30 hover:text-primary-400 transition-all font-black uppercase tracking-widest text-[9px] shadow-sm">Next Page</button>
             </div>
          </div>
       </div>
    </div>
  );
};

export default OrderHistory;
