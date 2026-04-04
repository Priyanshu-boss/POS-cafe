import { useState, useEffect } from 'react';
import axios from 'axios';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { DollarSign, ShoppingBag, Users, Utensils } from 'lucide-react';

import { useNavigate } from 'react-router-dom';

const StatCard = ({ icon: Icon, title, value, color, onClick }) => (
  <button onClick={onClick} className="card flex items-center gap-4 border-gray-700 bg-gray-800 hover:bg-gray-700 hover:border-gray-500 transition-colors w-full text-left group">
    <div className={`p-4 rounded ${color} shadow-sm group-hover:scale-110 transition-transform`}>
      <Icon className="text-white" size={24} />
    </div>
    <div>
      <p className="text-sm text-gray-400 font-medium uppercase tracking-wider group-hover:text-gray-300">{title}</p>
      <h3 className="text-2xl font-bold text-gray-100">{value}</h3>
    </div>
  </button>
);

const Dashboard = () => {
  const [stats, setStats] = useState({ revenue: 0, orders: 0, tables: 0, products: 0 });
  const [recentOrders, setRecentOrders] = useState([]);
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
      <div className="mb-6 flex justify-between items-center">
         <div>
            <h2 className="text-2xl font-bold text-gray-100 tracking-wider">Business Overview</h2>
            <p className="text-gray-400 mt-1">Real-time cafe statistics</p>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <StatCard icon={DollarSign} title="Total Revenue" value={`$${stats.revenue}`} color="bg-primary-600" onClick={() => navigate('/dashboard/revenue')} />
        <StatCard icon={ShoppingBag} title="Total Orders" value={stats.orders} color="bg-secondary-600" onClick={() => navigate('/dashboard/orders')} />
        <StatCard icon={Users} title="Active Tables" value={stats.tables} color="bg-green-600" onClick={() => navigate('/floor')} />
        <StatCard icon={Utensils} title="Menu Items" value={stats.products} color="bg-orange-600" onClick={() => navigate('/pos')} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-[400px]">
        {/* Chart */}
        <div className="lg:col-span-2 card flex flex-col border-gray-700 bg-gray-800">
          <h3 className="font-bold text-gray-200 mb-4 tracking-wider uppercase text-sm">Revenue Flow</h3>
          <div className="flex-1 w-full min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#db2777" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#db2777" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} dx={-10} tickFormatter={val => `$${val}`} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: '1px solid #374151', padding: '12px', backgroundColor: '#1f2937', color: '#f3f4f6' }}
                  itemStyle={{ color: '#ec4899', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#db2777" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Orders List */}
        <div className="card flex flex-col border-gray-700 bg-gray-800">
          <h3 className="font-bold text-gray-200 mb-4 tracking-wider uppercase text-sm">Recent Ledger</h3>
          <div className="flex-1 overflow-y-auto pr-2 space-y-3">
             {recentOrders.map(order => (
               <div key={order._id} className="flex justify-between items-center p-3 hover:bg-gray-700 rounded border border-gray-700 transition-colors">
                  <div className="flex flex-col gap-1">
                     <span className="font-medium text-gray-200 text-sm">Table {order.table?.tableNumber || 'TKW'}</span>
                     <span className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleTimeString()}</span>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                     <span className="font-bold text-primary-500">${order.totalAmount.toFixed(2)}</span>
                     <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded ${
                       order.paymentMethod === 'Cash' ? 'bg-green-500/20 text-green-400' : 'bg-primary-500/20 text-primary-400'
                     }`}>
                       {order.paymentMethod}
                     </span>
                  </div>
               </div>
             ))}
             {recentOrders.length === 0 && (
                <div className="text-center text-gray-500 mt-10">No orders today.</div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
