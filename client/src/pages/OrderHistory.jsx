import { useState, useEffect } from 'react';
import axios from 'axios';
import { ArrowLeft, ChefHat, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('http://localhost:5000/api/orders')
      .then(res => setOrders(res.data))
      .catch(console.error);
  }, []);

  return (
    <div className="h-full flex flex-col p-6 text-gray-200">
       <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-400 hover:text-primary-500 mb-6 transition-colors w-max">
          <ArrowLeft size={20} /> Back to Dashboard
       </button>
       
       <div className="mb-8 flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white">Full Order History</h1>
            <p className="text-gray-400 text-sm mt-1">Chronological ledger of all restaurant token tickets.</p>
          </div>
          <div className="bg-gray-800 px-4 py-2 rounded border border-gray-700 font-mono text-sm">
             Total Tickets: <span className="text-primary-500 font-bold">{orders.length}</span>
          </div>
       </div>

       <div className="card bg-gray-900 border border-gray-800 shadow-xl flex-1 overflow-hidden flex flex-col pt-0">
          <div className="flex-1 overflow-y-auto w-full">
             <table className="w-full text-left">
                <thead className="text-xs text-gray-500 uppercase tracking-widest bg-gray-900 sticky top-0 shadow-sm z-10">
                   <tr>
                      <th className="px-6 py-4">Token</th>
                      <th className="px-6 py-4">Table</th>
                      <th className="px-6 py-4">Contents</th>
                      <th className="px-6 py-4 text-center">Status</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                   {orders.map(o => (
                     <tr key={o._id} className="hover:bg-gray-800/40 transition-colors">
                        <td className="px-6 py-4 font-mono font-bold text-gray-100">{o.orderNumber || o._id.substring(18)}</td>
                        <td className="px-6 py-4">
                           {o.table ? (
                             <span className="text-gray-300">Table {o.table?.tableNumber}</span>
                           ) : (
                             <span className="text-gray-500 italic">Takeaway</span>
                           )}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-400">
                           {o.items.map(i => `${i.quantity}x ${i.name}`).join(', ').substring(0, 40)}
                           {o.items.map(i => i.name).join('').length > 40 ? '...' : ''}
                        </td>
                        <td className="px-6 py-4 flex justify-center">
                           {o.kitchenStatus === 'Completed' || o.kitchenStatus === 'Ready' ? (
                              <div className="flex items-center gap-1.5 text-green-500 text-xs font-bold uppercase tracking-wider bg-green-500/10 px-3 py-1 rounded-full border border-green-500/20">
                                 <CheckCircle2 size={14} /> {o.kitchenStatus}
                              </div>
                           ) : (
                              <div className="flex items-center gap-1.5 text-yellow-500 text-xs font-bold uppercase tracking-wider bg-yellow-500/10 px-3 py-1 rounded-full border border-yellow-500/20">
                                 <ChefHat size={14} /> {o.kitchenStatus}
                              </div>
                           )}
                        </td>
                     </tr>
                   ))}
                </tbody>
             </table>
          </div>
       </div>
    </div>
  );
};

export default OrderHistory;
