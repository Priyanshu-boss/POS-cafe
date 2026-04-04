import { useState, useEffect } from 'react';
import axios from 'axios';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const RevenueReport = () => {
  const [orders, setOrders] = useState([]);
  const [totalRev, setTotalRev] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('http://localhost:5000/api/orders')
      .then(res => {
        setOrders(res.data);
        setTotalRev(res.data.reduce((sum, o) => sum + o.totalAmount, 0));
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
    <div className="h-full flex flex-col p-6 text-gray-200">
       <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-400 hover:text-primary-500 mb-6 transition-colors w-max">
          <ArrowLeft size={20} /> Back to Dashboard
       </button>
       
       <div className="mb-8">
          <h1 className="text-3xl font-black tracking-tight text-white">Revenue Report</h1>
          <p className="text-gray-400 text-sm mt-1">Detailed analysis of daily financial metrics.</p>
       </div>

       <div className="card bg-gray-900 border border-gray-800 p-6 mb-8 shadow-xl">
          <div className="flex justify-between items-end mb-6">
             <div className="flex flex-col gap-1">
                <span className="text-sm font-bold text-gray-500 uppercase tracking-widest">Total Income</span>
                <span className="text-4xl font-black text-primary-500">${totalRev.toFixed(2)}</span>
             </div>
          </div>
          <div className="w-full h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRevLg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#db2777" stopOpacity={0.4}/>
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
                <Area type="monotone" dataKey="revenue" stroke="#db2777" strokeWidth={3} fillOpacity={1} fill="url(#colorRevLg)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
       </div>

       <div className="card bg-gray-900 border border-gray-800 p-6 shadow-xl flex-1 overflow-hidden flex flex-col">
          <h3 className="font-bold tracking-wider text-gray-400 uppercase text-xs mb-4">Transaction History</h3>
          <div className="flex-1 overflow-y-auto">
             <table className="w-full text-left">
                <thead className="text-xs text-gray-500 uppercase bg-gray-800/50 sticky top-0">
                   <tr>
                      <th className="px-4 py-3 rounded-l">Time</th>
                      <th className="px-4 py-3">Token</th>
                      <th className="px-4 py-3">Method</th>
                      <th className="px-4 py-3 text-right rounded-r">Amount</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                   {orders.map(o => (
                     <tr key={o._id} className="hover:bg-gray-800/30 transition-colors">
                        <td className="px-4 py-4 text-sm text-gray-300">{new Date(o.createdAt).toLocaleTimeString()}</td>
                        <td className="px-4 py-4 font-mono text-xs text-primary-500">{o.orderNumber || o._id.substring(18)}</td>
                        <td className="px-4 py-4">
                           <span className="bg-gray-800 border border-gray-700 text-gray-300 text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded">
                              {o.paymentMethod}
                           </span>
                        </td>
                        <td className="px-4 py-4 text-right font-bold text-gray-100">${o.totalAmount.toFixed(2)}</td>
                     </tr>
                   ))}
                </tbody>
             </table>
          </div>
       </div>
    </div>
  );
};

export default RevenueReport;
