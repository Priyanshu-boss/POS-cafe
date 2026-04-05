import { useState, useEffect } from 'react';
import axios from 'axios';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { DollarSign, ShoppingBag, Users, Utensils, TrendingUp, PieChart as PieChartIcon, Activity, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';

const StatCard = ({ icon: Icon, title, value, colorClass, gradientClass, onClick }) => (
  <button onClick={onClick} className={`glass-panel group flex items-center justify-between p-6 transition-all duration-500 hover:scale-[1.02] cursor-pointer text-left w-full border border-indigo-500/10 hover:border-${colorClass.split('-')[1] || 'primary'}-500/50 shadow-sm hover:shadow-[0_0_30px_rgba(var(--tw-${colorClass.split('-')[1] || 'primary'}-500),0.2)]`}>
    <div className="flex flex-col gap-1">
      <p className="text-xs font-bold tracking-widest text-indigo-300 uppercase">{title}</p>
      <h3 className="text-3xl font-black text-white drop-shadow-md">{value}</h3>
    </div>
    <div className={`p-4 rounded-2xl ${gradientClass} flex items-center justify-center transition-transform group-hover:rotate-12 group-hover:scale-110 shadow-lg`}>
      <Icon className="text-white" size={28} />
    </div>
  </button>
);

const COLORS = ['#14b8a6', '#a855f7', '#6366f1', '#f59e0b', '#ec4899'];

const Dashboard = () => {
  const [stats, setStats] = useState({ revenue: '0.00', orders: 0, tables: 0, products: 0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [pieData, setPieData] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [ordersRes, tablesRes, productsRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/orders`),
          axios.get(`${API_BASE_URL}/api/tables`),
          axios.get(`${API_BASE_URL}/api/products`)
        ]);

        const orders = Array.isArray(ordersRes.data) ? ordersRes.data : [];
        const productsList = Array.isArray(productsRes.data) ? productsRes.data : [];
        const tablesList = Array.isArray(tablesRes.data) ? tablesRes.data : [];
        
        const totalRevenue = orders.reduce((sum, order) => sum + (Number(order.totalAmount) || 0), 0);

        setStats({
          revenue: totalRevenue.toFixed(2),
          orders: orders.length,
          tables: tablesList.length,
          products: productsList.length
        });
        
        setRecentOrders(orders.slice(0, 5));

        const itemFreq = {};
        const catFreq = {};
        
        orders.forEach(o => {
          if (o.items && Array.isArray(o.items)) {
            o.items.forEach(i => {
               const name = i.name || 'Unknown';
               itemFreq[name] = (itemFreq[name] || 0) + (i.quantity || 1);
               
               const prod = productsList.find(p => p._id === i.product);
               const cat = prod?.category || 'Other';
               catFreq[cat] = (catFreq[cat] || 0) + (i.quantity || 1);
            });
          }
        });
        
        const sortedItems = Object.entries(itemFreq)
           .sort((a, b) => b[1] - a[1])
           .slice(0, 5)
           .map(([name, count]) => ({ name, count }));
           
        setTopProducts(sortedItems);
        
        const pieChartData = Object.entries(catFreq).map(([name, value]) => ({ name, value }));
        setPieData(pieChartData.length > 0 ? pieChartData : [{ name: 'No Data', value: 1 }]);
        
      } catch (error) {
        console.error("Dashboard DB Err", error);
      }
    };
    fetchDashboardData();
  }, []);

  const chartData = [
    { name: '10am', revenue: 120 },
    { name: '12pm', revenue: 450 },
    { name: '2pm', revenue: 380 },
    { name: '4pm', revenue: 290 },
    { name: '6pm', revenue: 600 },
    { name: '8pm', revenue: 850 },
    { name: '10pm', revenue: 400 },
  ];

  return (
    <div className="h-full flex flex-col overflow-auto pr-2 pb-8 hidden-scrollbar">
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
         <div>
            <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-accent-400 tracking-wider drop-shadow-sm flex items-center gap-3">
               <Activity size={28} className="text-primary-500 animate-pulse"/>
               Business Overview
            </h2>
            <p className="text-indigo-300 mt-1 font-medium tracking-wide">Real-time point-of-sale statistics</p>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard icon={DollarSign} title="Total Revenue" value={`₹${stats.revenue}`} colorClass="text-emerald" gradientClass="bg-gradient-to-br from-emerald-400 to-teal-600 shadow-emerald-500/40" onClick={() => navigate('/dashboard/revenue')} />
        <StatCard icon={ShoppingBag} title="Total Orders" value={stats.orders} colorClass="text-primary" gradientClass="bg-gradient-to-br from-primary-400 to-primary-600 shadow-primary-500/40" onClick={() => navigate('/dashboard/orders')} />
        <StatCard icon={Users} title="Active Tables" value={stats.tables} colorClass="text-accent" gradientClass="bg-gradient-to-br from-accent-400 to-purple-600 shadow-accent-500/40" onClick={() => navigate('/floor')} />
        <StatCard icon={Utensils} title="Menu Items" value={stats.products} colorClass="text-rose" gradientClass="bg-gradient-to-br from-rose-400 to-pink-600 shadow-rose-500/40" onClick={() => navigate('/products')} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
        {/* Main Chart */}
        <div className="lg:col-span-2 glass-panel p-6 flex flex-col min-h-[350px]">
          <h3 className="font-bold text-indigo-100 mb-6 tracking-widest uppercase text-xs flex items-center gap-2">
             <TrendingUp size={16} className="text-primary-400"/> Revenue Flow
          </h3>
          <div className="flex-1 w-full relative">
            <div className="absolute inset-0 bg-primary-500/5 blur-[100px] rounded-full"></div>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.5}/>
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e1b4b" opacity={0.5} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#818cf8', fontSize: 12, fontWeight: 600}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#818cf8', fontSize: 12, fontWeight: 600}} dx={-10} tickFormatter={val => `₹${val}`} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: '1px solid rgba(20,184,166,0.3)', padding: '12px', backgroundColor: 'rgba(12,10,26,0.9)', color: '#e0e7ff', backdropFilter: 'blur(10px)', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)' }}
                  itemStyle={{ color: '#2dd4bf', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#2dd4bf" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" style={{ filter: `drop-shadow(0px 10px 10px rgba(45,212,191,0.2))` }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="glass-panel p-6 flex flex-col min-h-[350px]">
          <h3 className="font-bold text-indigo-100 mb-2 tracking-widest uppercase text-xs flex items-center gap-2">
             <PieChartIcon size={16} className="text-accent-400"/> Order By Category
          </h3>
          <div className="flex-1 w-full relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="rgba(255,255,255,0.05)"
                  strokeWidth={2}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: '1px solid rgba(168,85,247,0.3)', backgroundColor: 'rgba(12,10,26,0.9)', color: '#e0e7ff', backdropFilter: 'blur(10px)' }}
                  itemStyle={{ fontWeight: 'bold' }}
                />
                <Legend layout="horizontal" verticalAlign="bottom" align="center" iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 600, color: '#818cf8', paddingTop: '20px' }}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Orders */}
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
          <div className="glass-panel p-6 flex flex-col">
            <h3 className="font-bold text-indigo-100 mb-6 tracking-widest uppercase text-xs">Top Selling Items</h3>
            <div className="flex-1 space-y-3">
               {topProducts.map((p, idx) => (
                 <div key={idx} className="flex justify-between items-center bg-dark-900/40 p-4 rounded-2xl border border-indigo-500/10 hover:border-primary-500/30 transition-all hover:bg-dark-800/80 group">
                    <div className="flex items-center gap-4">
                       <div className="w-8 h-8 rounded-full bg-dark-800 border border-indigo-500/20 flex items-center justify-center font-black text-indigo-400 group-hover:text-primary-400 group-hover:border-primary-500/50 transition-colors">{idx + 1}</div>
                       <span className="font-bold text-indigo-100 text-sm tracking-wide">{p.name}</span>
                    </div>
                    <span className="font-black text-primary-400 bg-primary-500/10 px-3 py-1.5 rounded-xl border border-primary-500/20 shadow-inner">{p.count}x</span>
                 </div>
               ))}
               {topProducts.length === 0 && <div className="text-indigo-400/50 text-sm font-medium text-center py-6">No sufficient data.</div>}
            </div>
          </div>

          <div className="glass-panel p-6 flex flex-col">
            <h3 className="font-bold text-indigo-100 mb-6 tracking-widest uppercase text-xs">Recent Transactions</h3>
            <div className="flex-1 overflow-y-auto pr-2 space-y-3 hidden-scrollbar">
               {recentOrders.map(order => (
                 <div key={order._id} className="flex justify-between items-center p-4 bg-dark-900/40 hover:bg-dark-800/80 rounded-2xl border border-indigo-500/10 hover:border-accent-400/30 transition-all group">
                    <div className="flex flex-col gap-1.5">
                       <span className="font-bold text-indigo-100 text-sm tracking-wide">Table {order.table?.tableNumber || 'Takeaway'}</span>
                       <span className="text-xs font-semibold text-indigo-400 flex items-center gap-1"><Clock size={10}/> {new Date(order.createdAt).toLocaleTimeString()}</span>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                       <span className="font-black text-emerald-400 tracking-wide text-sm drop-shadow-[0_0_10px_rgba(52,211,153,0.3)]">₹{(Number(order.totalAmount) || 0).toFixed(2)}</span>
                       <span className={`text-[9px] uppercase tracking-widest font-black px-2 py-0.5 rounded-md border ${
                         order.paymentMethod === 'Cash' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-primary-500/10 text-primary-400 border-primary-500/20'
                       }`}>
                         {order.paymentMethod || 'Unknown'}
                       </span>
                    </div>
                 </div>
               ))}
               {recentOrders.length === 0 && <div className="text-center text-indigo-400/50 mt-6 text-sm font-medium">Awaiting transactions.</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
