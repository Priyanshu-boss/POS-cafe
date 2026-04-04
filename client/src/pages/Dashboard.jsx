import { useState, useEffect } from 'react';
import axios from 'axios';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { DollarSign, ShoppingBag, Users, Utensils, Plus, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const StatCard = ({ icon: Icon, title, value, color, onClick }) => (
  <button onClick={onClick} className="glass-panel group flex items-center justify-between p-6 transition-all hover:bg-dark-800 hover:scale-[1.02] cursor-pointer text-left w-full border-l-4 border-l-transparent hover:border-l-primary-500">
    <div className="flex flex-col gap-1">
      <p className="text-sm font-bold tracking-wider text-slate-400 uppercase">{title}</p>
      <h3 className="text-3xl font-black text-slate-100">{value}</h3>
    </div>
    <div className={`p-4 rounded-xl ${color} bg-opacity-20 flex items-center justify-center transition-transform group-hover:rotate-12`}>
      <Icon className={color.replace('bg-', 'text-').replace('-500', '-400')} size={28} />
    </div>
  </button>
);

const Dashboard = () => {
  const [stats, setStats] = useState({ revenue: 0, orders: 0, tables: 0, products: 0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [ordersRes, tablesRes, productsRes] = await Promise.all([
          axios.get('http://localhost:5000/api/orders'),
          axios.get('http://localhost:5000/api/tables'),
          axios.get('http://localhost:5000/api/products')
        ]);

        const orders = ordersRes.data;
        const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);

        setStats({
          revenue: totalRevenue.toFixed(2),
          orders: orders.length,
          tables: tablesRes.data.length,
          products: productsRes.data.length
        });
        
        setRecentOrders(orders.slice(0, 5));

        const itemFreq = {};
        orders.forEach(o => {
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
    <div className="h-full flex flex-col overflow-auto pr-2 pb-4">
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
         <div>
            <h2 className="text-3xl font-black text-slate-100 tracking-wider">Business Overview</h2>
            <p className="text-slate-400 mt-1 font-medium">Real-time point-of-sale statistics</p>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard icon={DollarSign} title="Total Revenue" value={`$${stats.revenue}`} color="bg-emerald-500" onClick={() => navigate('/dashboard/revenue')} />
        <StatCard icon={ShoppingBag} title="Total Orders" value={stats.orders} color="bg-primary-500" onClick={() => navigate('/dashboard/orders')} />
        <StatCard icon={Users} title="Active Tables" value={stats.tables} color="bg-indigo-500" onClick={() => navigate('/floor')} />
        <StatCard icon={Utensils} title="Menu Items" value={stats.products} color="bg-rose-500" onClick={() => navigate('/products')} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-[400px]">
        {/* Chart */}
        <div className="lg:col-span-2 glass-panel p-6 flex flex-col">
          <h3 className="font-bold text-slate-200 mb-6 tracking-widest uppercase text-sm flex items-center gap-2">
             <TrendingUp size={16} className="text-primary-500"/> Revenue Flow
          </h3>
          <div className="flex-1 w-full min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dx={-10} tickFormatter={val => `$${val}`} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: '1px solid #1e293b', padding: '12px', backgroundColor: '#0f172a', color: '#f8fafc', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}
                  itemStyle={{ color: '#f59e0b', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#f59e0b" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          {/* Top Products */}
          <div className="glass-panel p-6 flex flex-col flex-1">
            <h3 className="font-bold text-slate-200 mb-4 tracking-widest uppercase text-xs text-primary-400">Most Bought Items</h3>
            <div className="flex-1 space-y-3">
               {topProducts.map((p, idx) => (
                 <div key={idx} className="flex justify-between items-center bg-dark-900/50 p-3 rounded-xl border border-slate-700/30">
                    <div className="flex items-center gap-3">
                       <span className="font-black text-slate-500 text-lg w-4">{idx + 1}</span>
                       <span className="font-semibold text-slate-200 text-sm">{p.name}</span>
                    </div>
                    <span className="font-bold text-primary-500 bg-primary-500/10 px-2 py-1 rounded-lg text-xs">{p.count}x</span>
                 </div>
               ))}
               {topProducts.length === 0 && <div className="text-slate-500 text-sm text-center py-4">No data yet.</div>}
            </div>
          </div>

          {/* Recent Orders List */}
          <div className="glass-panel p-6 flex flex-col flex-1">
            <h3 className="font-bold text-slate-200 mb-4 tracking-widest uppercase text-xs">Recent Ledger</h3>
            <div className="flex-1 overflow-y-auto pr-2 space-y-3">
               {recentOrders.map(order => (
                 <div key={order._id} className="flex justify-between items-center p-3 hover:bg-dark-900/80 rounded-xl border border-slate-700/50 transition-colors">
                    <div className="flex flex-col gap-1">
                       <span className="font-bold text-slate-200 text-sm">Table {order.table?.tableNumber || 'TW'}</span>
                       <span className="text-xs font-semibold text-slate-500">{new Date(order.createdAt).toLocaleTimeString()}</span>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                       <span className="font-black text-emerald-400 text-sm">${order.totalAmount.toFixed(2)}</span>
                       <span className={`text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-md ${
                         order.paymentMethod === 'Cash' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-primary-500/20 text-primary-400'
                       }`}>
                         {order.paymentMethod}
                       </span>
                    </div>
                 </div>
               ))}
               {recentOrders.length === 0 && (
                  <div className="text-center text-slate-500 mt-4 text-sm font-medium">No orders today.</div>
               )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
