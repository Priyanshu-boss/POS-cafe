import { useState, useEffect } from 'react';
import axios from 'axios';
import io from 'socket.io-client';

const KitchenDisplay = () => {
  const [orders, setOrders] = useState([]);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const s = io('http://localhost:5000');
    setSocket(s);

    axios.get('http://localhost:5000/api/orders')
      .then(res => setOrders(res.data))
      .catch(console.error);

    s.on('order_added', (newOrder) => {
      setOrders(prev => [newOrder, ...prev]);
    });

    s.on('order_status_changed', (updatedOrder) => {
      setOrders(prev => prev.map(o => o._id === updatedOrder._id ? updatedOrder : o));
    });

    return () => s.disconnect();
  }, []);

  const updateStatus = async (orderId, newStatus) => {
    try {
      await axios.put(`http://localhost:5000/api/orders/${orderId}`, { kitchenStatus: newStatus });
    } catch (error) {
      console.error(error);
    }
  };

  const columns = ['To Cook', 'Preparing', 'Ready'];

  return (
    <div className="h-full flex flex-col">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-100">Kitchen Display System</h2>
        <p className="text-gray-400">Manage live orders</p>
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 overflow-hidden">
        {columns.map(status => (
          <div key={status} className="bg-gray-900 border border-gray-800 rounded flex flex-col hide-scrollbar">
            <div className={`p-4 font-bold text-white uppercase text-sm tracking-wider ${
              status === 'To Cook' ? 'bg-red-600/80' : 
              status === 'Preparing' ? 'bg-yellow-600/80' : 
              'bg-green-600/80'
            }`}>
              {status} • {orders.filter(o => o.kitchenStatus === status).length}
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
              {orders.filter(o => o.kitchenStatus === status).map(order => (
                <div key={order._id} className="card bg-gray-800 border-gray-700 shadow-md">
                  <div className="flex justify-between items-start mb-3 border-b border-gray-700 pb-2">
                    <span className="font-bold text-gray-200">Table {order.table?.tableNumber || 'Takeaway'}</span>
                    <span className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleTimeString()}</span>
                  </div>
                  
                  <ul className="space-y-2 mb-4">
                    {order.items.map(item => (
                      <li key={item._id} className="flex justify-between text-sm text-gray-300">
                        <span><span className="font-bold text-primary-500">{item.quantity}x</span> {item.name}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex gap-2 mt-auto">
                    {status === 'To Cook' && (
                      <button onClick={() => updateStatus(order._id, 'Preparing')} className="btn-primary w-full text-xs py-1.5 uppercase tracking-wider">Start Prep</button>
                    )}
                    {status === 'Preparing' && (
                      <button onClick={() => updateStatus(order._id, 'Ready')} className="btn-primary w-full bg-green-600 hover:bg-green-700 text-xs py-1.5 uppercase tracking-wider">Mark Ready</button>
                    )}
                    {status === 'Ready' && (
                      <button onClick={() => updateStatus(order._id, 'Completed')} className="btn-outline w-full text-xs py-1.5 uppercase tracking-wider text-gray-400">Archive</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default KitchenDisplay;
