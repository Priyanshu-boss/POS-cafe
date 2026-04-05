import { useState, useEffect } from 'react';
import axios from 'axios';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { DollarSign, ShoppingBag, Users, Utensils, TrendingUp, PieChart as PieChartIcon, Clock, Filter, Download, FileText, FileSpreadsheet } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { API_BASE_URL } from '../config';

const PIE_COLORS = ['#3d9b8f','#7c6aab','#5a8ab0','#b07a5a','#6baa7c'];

const StatCard = ({ icon: Icon, title, value, iconBg, onClick }) => (
  <button onClick={onClick}
    className="glass-panel group flex items-center justify-between p-5 w-full text-left hover:bg-dark-700/50 hover:border-white/10 transition-all duration-200 cursor-pointer">
    <div>
      <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">{title}</p>
      <h3 className="text-2xl font-bold text-slate-100 mt-1">{value}</h3>
    </div>
    <div className={`p-3 rounded-xl ${iconBg} flex items-center justify-center transition-transform duration-200 group-hover:scale-105`}>
      <Icon className="text-white" size={22}/>
    </div>
  </button>
);

const PERIODS = [
  { label: 'Today',   value: 'today' },
  { label: 'Week',    value: 'week' },
  { label: 'Month',   value: 'month' },
  { label: 'All',     value: 'all' },
];

const Dashboard = () => {
  const [allOrders, setAllOrders]   = useState([]);
  const [sessions, setSessions]     = useState([]);
  const [products, setProducts]     = useState([]);
  const [tables, setTables]         = useState([]);
  const [period, setPeriod]         = useState('all');
  const [sessionFilter, setSessionFilter] = useState('');
  const [productFilter, setProductFilter] = useState('');
  const [showFilters, setShowFilters]     = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetch = async () => {
      try {
        const [oRes, tRes, pRes, sRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/orders`),
          axios.get(`${API_BASE_URL}/api/tables`),
          axios.get(`${API_BASE_URL}/api/products`),
          axios.get(`${API_BASE_URL}/api/sessions`).catch(()=>({data:[]})),
        ]);
        setAllOrders(Array.isArray(oRes.data) ? oRes.data : []);
        setTables(Array.isArray(tRes.data) ? tRes.data : []);
        setProducts(Array.isArray(pRes.data) ? pRes.data : []);
        setSessions(Array.isArray(sRes.data) ? sRes.data : []);
      } catch (e) { console.error(e); }
    };
    fetch();
  }, []);

  // Apply filters
  const filteredOrders = allOrders.filter(o => {
    if (!o) return false;
    // Period filter
    if (period !== 'all') {
      const d = new Date(o.createdAt);
      const now = new Date();
      if (period === 'today') {
        if (d.toDateString() !== now.toDateString()) return false;
      } else if (period === 'week') {
        const weekAgo = new Date(now - 7*24*60*60*1000);
        if (d < weekAgo) return false;
      } else if (period === 'month') {
        const monthAgo = new Date(now - 30*24*60*60*1000);
        if (d < monthAgo) return false;
      }
    }
    // Session filter
    if (sessionFilter && (o.session?._id || o.session) !== sessionFilter) return false;
    // Product filter: check if any item matches
    if (productFilter) {
      const hasProduct = (o.items||[]).some(i => (i.product?._id||i.product||'') === productFilter || (i.name||'').toLowerCase().includes(productFilter.toLowerCase()));
      if (!hasProduct) return false;
    }
    return true;
  });

  const revenue   = filteredOrders.reduce((s,o) => s+(Number(o.totalAmount)||0), 0);
  const itemFreq  = {}, catFreq = {};
  filteredOrders.forEach(o => {
    (o.items||[]).forEach(i => {
      itemFreq[i.name||'Unknown'] = (itemFreq[i.name||'Unknown']||0) + (i.quantity||1);
      const prod = products.find(p=>p._id===i.product);
      const cat  = prod?.category||'Other';
      catFreq[cat] = (catFreq[cat]||0) + (i.quantity||1);
    });
  });
  const topProducts = Object.entries(itemFreq).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([name,count])=>({name,count}));
  const pieData    = Object.entries(catFreq).map(([name,value])=>({name,value}));

  // Hourly chart from filtered orders
  const hourBuckets = {};
  filteredOrders.forEach(o => {
    const h = new Date(o.createdAt).getHours();
    const label = `${h}:00`;
    hourBuckets[label] = (hourBuckets[label]||0) + (Number(o.totalAmount)||0);
  });
  const chartData = Object.entries(hourBuckets).sort((a,b)=>parseInt(a)- parseInt(b)).map(([name,revenue])=>({name,revenue}));
  const chartFallback = [
    {name:'10am',revenue:120},{name:'12pm',revenue:450},{name:'2pm',revenue:380},
    {name:'4pm',revenue:290},{name:'6pm',revenue:600},{name:'8pm',revenue:850},{name:'10pm',revenue:400},
  ];

  // CSV Export
  const exportCSV = () => {
    const rows = [['Order#','Table','Amount','Payment','Date']];
    filteredOrders.forEach(o => rows.push([
      o.orderNumber||'', o.table?.tableNumber||'Takeaway',
      (Number(o.totalAmount)||0).toFixed(2),
      o.paymentMethod||'', new Date(o.createdAt).toLocaleString(),
    ]));
    const csv  = rows.map(r=>r.join(',')).join('\n');
    const blob = new Blob([csv], {type:'text/csv'});
    const url  = URL.createObjectURL(blob);
    const a    = Object.assign(document.createElement('a'), {href:url, download:'pos_report.csv'});
    a.click(); URL.revokeObjectURL(url);
  };

  // PDF Generation using jsPDF and autotable
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text('POS Business Overview Report', 14, 15);
    
    // Header Info
    const pLabel = PERIODS.find(p=>p.value===period)?.label || period;
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Period: ${pLabel}`, 14, 22);
    doc.text(`Total Orders: ${filteredOrders.length}`, 14, 27);
    doc.text(`Total Revenue: Rs ${revenue.toFixed(2)}`, 14, 32);
    
    // Transactions Table
    const rows = filteredOrders.map(o => [
      o.orderNumber || '—',
      o.table?.tableNumber || 'Takeaway',
      (Number(o.totalAmount)||0).toFixed(2),
      o.paymentMethod || '—',
      new Date(o.createdAt).toLocaleString(),
    ]);

    autoTable(doc, {
      startY: 40,
      head: [['Order #', 'Table', 'Amount', 'Payment Method', 'Date']],
      body: rows,
      theme: 'grid',
      headStyles: { fillColor: [61, 155, 143] },
    });
    
    doc.save('pos_report.pdf');
  };

  const tooltipStyle = {
    borderRadius:'12px', border:'1px solid rgba(255,255,255,0.08)',
    padding:'10px 14px', backgroundColor:'rgba(21,20,35,0.95)',
    color:'#e2e8f0', backdropFilter:'blur(12px)',
    boxShadow:'0 8px 24px rgba(0,0,0,0.4)', fontSize:'12px', fontWeight:500,
  };

  return (
    <div className="h-full flex flex-col overflow-auto pb-6 space-y-5">

      {/* Header + filters */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
            <TrendingUp size={20} className="text-primary-400"/> Business Overview
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">Real-time point-of-sale statistics</p>
        </div>

        <div className="flex items-center gap-2">
          {/* Period quick buttons */}
          <div className="flex items-center gap-1 bg-dark-900/60 p-1 rounded-xl border border-white/6">
            {PERIODS.map(p=>(
              <button key={p.value} onClick={()=>setPeriod(p.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all
                  ${period===p.value ? 'bg-primary-600/80 text-white shadow-sm' : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'}`}>
                {p.label}
              </button>
            ))}
          </div>

          <button onClick={()=>setShowFilters(!showFilters)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-all
              ${showFilters ? 'bg-accent-500/20 text-accent-300 border-accent-500/30' : 'text-slate-400 border-white/8 hover:text-slate-100 hover:border-white/15'}`}>
            <Filter size={13}/> Filters
          </button>

          <div className="flex items-center gap-1">
            <button onClick={exportCSV} title="Export CSV"
              className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-400 border border-white/8 hover:text-primary-400 hover:border-primary-500/30 transition-all">
              <FileSpreadsheet size={14}/> XLS
            </button>
            <button onClick={exportPDF} title="Export PDF"
              className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-400 border border-white/8 hover:text-primary-400 hover:border-primary-500/30 transition-all">
              <FileText size={14}/> PDF
            </button>
          </div>
        </div>
      </div>

      {/* Advanced filters panel */}
      {showFilters && (
        <div className="glass-panel p-4 flex flex-wrap gap-4 animate-in slide-in-from-top-2 duration-150">
          <div className="flex flex-col gap-1.5 min-w-[200px]">
            <label className="text-xs font-medium text-slate-400">Session</label>
            <select value={sessionFilter} onChange={e=>setSessionFilter(e.target.value)}
              className="bg-dark-900/80 border border-white/8 rounded-xl px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-primary-500/50 transition-all cursor-pointer">
              <option value="">All Sessions</option>
              {sessions.map(s=>(
                <option key={s._id} value={s._id}>
                  {new Date(s.openedAt).toLocaleDateString()} – #{s._id.slice(-6)}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5 min-w-[200px]">
            <label className="text-xs font-medium text-slate-400">Product</label>
            <select value={productFilter} onChange={e=>setProductFilter(e.target.value)}
              className="bg-dark-900/80 border border-white/8 rounded-xl px-3 py-2 text-slate-100 text-sm focus:outline-none focus:border-primary-500/50 transition-all cursor-pointer">
              <option value="">All Products</option>
              {products.map(p=><option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
          </div>
          <div className="flex items-end">
            <button onClick={()=>{setSessionFilter('');setProductFilter('');}}
              className="px-3 py-2 text-xs text-slate-500 hover:text-rose-400 border border-white/6 rounded-xl transition-all">
              Clear Filters
            </button>
          </div>
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={DollarSign} title="Revenue" value={`₹${revenue.toFixed(0)}`} iconBg="bg-emerald-600/70" onClick={()=>navigate('/dashboard/revenue')}/>
        <StatCard icon={ShoppingBag} title="Orders" value={filteredOrders.length} iconBg="bg-primary-600/70" onClick={()=>navigate('/dashboard/orders')}/>
        <StatCard icon={Users} title="Tables" value={tables.length} iconBg="bg-accent-500/70" onClick={()=>navigate('/floor')}/>
        <StatCard icon={Utensils} title="Menu Items" value={products.length} iconBg="bg-amber-600/70" onClick={()=>navigate('/products')}/>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 glass-panel p-5 flex flex-col min-h-[260px]">
          <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
            <TrendingUp size={15} className="text-primary-400"/> Revenue Flow
            {period !== 'all' && <span className="ml-auto text-xs text-slate-500">{PERIODS.find(p=>p.value===period)?.label}</span>}
          </h3>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData.length?chartData:chartFallback} margin={{top:4,right:4,left:-16,bottom:0}}>
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3d9b8f" stopOpacity={0.35}/>
                    <stop offset="95%" stopColor="#3d9b8f" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.04)"/>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill:'#64748b',fontSize:11}} dy={8}/>
                <YAxis axisLine={false} tickLine={false} tick={{fill:'#64748b',fontSize:11}} dx={-4} tickFormatter={v=>`₹${v}`}/>
                <Tooltip contentStyle={tooltipStyle} itemStyle={{color:'#52b3a6'}}/>
                <Area type="monotone" dataKey="revenue" stroke="#3d9b8f" strokeWidth={2.5} fillOpacity={1} fill="url(#areaGrad)"/>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel p-5 flex flex-col min-h-[260px]">
          <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
            <PieChartIcon size={15} className="text-accent-400"/> By Category
          </h3>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData.length?pieData:[{name:'No Data',value:1}]} cx="50%" cy="50%"
                  innerRadius={45} outerRadius={65} paddingAngle={4} dataKey="value" stroke="rgba(255,255,255,0.04)" strokeWidth={1}>
                  {(pieData.length?pieData:[{name:'No Data',value:1}]).map((_,i)=><Cell key={i} fill={PIE_COLORS[i%PIE_COLORS.length]}/>)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle}/>
                <Legend iconType="circle" wrapperStyle={{fontSize:'11px',color:'#94a3b8',paddingTop:'12px'}}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom tables */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-panel p-5">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Top Selling Items</h3>
          <div className="flex flex-col gap-2">
            {topProducts.map((p,idx)=>(
              <div key={idx} className="flex items-center justify-between p-3 bg-dark-900/50 rounded-xl border border-white/5 hover:border-white/10 transition-all">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-dark-800 border border-white/8 flex items-center justify-center text-xs font-bold text-slate-400">{idx+1}</span>
                  <span className="text-sm font-medium text-slate-200">{p.name}</span>
                </div>
                <span className="text-sm font-semibold text-primary-400 bg-primary-500/10 px-2.5 py-1 rounded-lg border border-primary-500/20">{p.count}×</span>
              </div>
            ))}
            {topProducts.length===0 && <p className="text-slate-500 text-sm text-center py-4">No data for this period.</p>}
          </div>
        </div>

        <div className="glass-panel p-5">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Recent Transactions</h3>
          <div className="flex flex-col gap-2">
            {filteredOrders.slice(0,5).map(order=>(
              <div key={order._id} className="flex items-center justify-between p-3 bg-dark-900/50 rounded-xl border border-white/5 hover:border-white/10 transition-all">
                <div>
                  <p className="text-sm font-medium text-slate-200">Table {order.table?.tableNumber||'Takeaway'}</p>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5"><Clock size={10}/> {new Date(order.createdAt).toLocaleTimeString()}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-sm font-semibold text-emerald-400">₹{(Number(order.totalAmount)||0).toFixed(2)}</span>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-md border ${
                    order.paymentMethod==='Cash'
                      ? 'text-emerald-400 bg-emerald-500/8 border-emerald-500/20'
                      : 'text-primary-400 bg-primary-500/8 border-primary-500/20'
                  }`}>{order.paymentMethod||'—'}</span>
                </div>
              </div>
            ))}
            {filteredOrders.length===0 && <p className="text-slate-500 text-sm text-center py-4">No transactions.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
