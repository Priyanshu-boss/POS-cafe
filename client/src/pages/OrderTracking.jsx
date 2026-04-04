import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import io from 'socket.io-client';
import { Clock, CheckCircle, ChefHat, PackageCheck, Info } from 'lucide-react';

const OrderTracking = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('id');
  const [order, setOrder] = useState(null);
  const [eta, setEta] = useState(0);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!orderId) return;

    const s = io('http://localhost:5000');
    setSocket(s);

    const fetchOrderData = async () => {
      try {
        const orderRes = await axios.get('http://localhost:5000/api/orders');
        const allOrders = orderRes.data;
        const currentOrder = allOrders.find(o => o._id === orderId);
        
        if (currentOrder) {
          setOrder(currentOrder);
          calculateEta(currentOrder, allOrders);
        }
      } catch (error) {
        console.error(error);
      }
    };

    fetchOrderData();

    s.on('order_status_changed', (updatedOrder) => {
      if (updatedOrder._id === orderId) {
        setOrder(updatedOrder);
      }
      // Re-fetch all to recalc ETA realistically
      fetchOrderData();
    });

    return () => s.disconnect();
  }, [orderId]);

  const calculateEta = (currentOrder, allOrders) => {
    if (['Ready', 'Completed'].includes(currentOrder.kitchenStatus)) {
      setEta(0);
      return;
    }

    // Sort to understand backlog
    const activeBacklog = allOrders.filter(o => 
      ['To Cook', 'Preparing'].includes(o.kitchenStatus) &&
      new Date(o.createdAt) <= new Date(currentOrder.createdAt)
    );

    let totalMinutes = 0;
    activeBacklog.forEach(o => {
      o.items.forEach(item => {
        const cat = item.product?.category || '';
        const qty = item.quantity || 1;
        
        let prepTime = 0;
        if (cat === 'Burger') prepTime = 5;
        if (cat === 'Pizza') prepTime = 4;
        if (cat === 'Sides') prepTime = 3;
        
        totalMinutes += (prepTime * qty);
      });
    });

    // Assume 1 cook station can handle ~3 items at a time
    const concurrentEffortTime = Math.ceil(totalMinutes / 3);
    setEta(concurrentEffortTime < 1 ? 1 : concurrentEffortTime);
  };

  if (!order) {
    return (
      <div className="h-screen bg-gray-950 flex items-center justify-center">
         <div className="text-gray-400 font-bold uppercase tracking-widest animate-pulse">Locating Order...</div>
      </div>
    );
  }

  const steps = ['To Cook', 'Preparing', 'Ready'];
  const currentStepIdx = steps.indexOf(order.kitchenStatus);

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center p-6 text-gray-200">
       <div className="w-full max-w-lg mt-8 flex justify-center mb-8">
           <div className="bg-primary-600/20 text-primary-500 border border-primary-500/50 px-6 py-2 rounded-full font-bold uppercase tracking-widest text-sm flex items-center gap-2 shadow-[0_0_15px_rgba(236,72,153,0.3)]">
               <Info size={16} /> Token {order.orderNumber}
           </div>
       </div>

       <div className="w-full max-w-lg glass-panel bg-gray-900 border border-gray-800 p-8 rounded-2xl shadow-2xl relative overflow-hidden">
          {/* Background decoration */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary-600/10 rounded-full blur-3xl -mr-20 -mt-20"></div>

          <div className="flex flex-col items-center mb-10 text-center relative z-10">
             <h1 className="text-3xl font-black tracking-tight text-white mb-2">Live Order Status</h1>
             <p className="text-gray-400 font-medium">We are preparing your meal!</p>
             
             {eta > 0 ? (
                <div className="mt-8 flex flex-col items-center">
                    <div className="w-24 h-24 rounded-full border-4 border-gray-800 flex items-center justify-center relative bg-gray-950 shadow-inner">
                       <Clock className="absolute text-gray-800 w-full h-full p-4 opacity-50 stroke-[1px]" />
                       <span className="text-3xl font-black text-primary-500 z-10 relative">{eta}</span>
                    </div>
                    <span className="mt-3 font-bold text-gray-300 uppercase tracking-widest text-xs">Minutes ETA</span>
                </div>
             ) : (
                <div className="mt-8 flex flex-col items-center animate-in zoom-in">
                    <div className="w-24 h-24 rounded-full bg-green-500/20 border-2 border-green-500 flex items-center justify-center shadow-[0_0_20px_rgba(34,197,94,0.3)]">
                       <PackageCheck className="text-green-500" size={48} />
                    </div>
                    <span className="mt-3 font-bold text-green-500 uppercase tracking-widest text-xs">Ready for Pickup</span>
                </div>
             )}
          </div>

          <div className="relative mb-6">
             {/* Progress Bar background */}
             <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-800 -translate-y-1/2 rounded z-0"></div>
             
             {/* Active Progress */}
             <div className="absolute top-1/2 left-0 h-1 bg-primary-600 -translate-y-1/2 rounded z-0 transition-all duration-500" style={{ width: `${(currentStepIdx / 2) * 100}%` }}></div>

             <div className="flex justify-between relative z-10">
                <div className="flex flex-col items-center gap-2">
                   <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${currentStepIdx >= 0 ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/50' : 'bg-gray-800 text-gray-500'}`}>
                      <CheckCircle size={16} />
                   </div>
                   <span className={`text-xs font-bold uppercase ${currentStepIdx >= 0 ? 'text-gray-200' : 'text-gray-600'}`}>Received</span>
                </div>

                <div className="flex flex-col items-center gap-2">
                   <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${currentStepIdx >= 1 ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/50' : 'bg-gray-800 text-gray-500'}`}>
                      <ChefHat size={16} />
                   </div>
                   <span className={`text-xs font-bold uppercase ${currentStepIdx >= 1 ? 'text-gray-200' : 'text-gray-600'}`}>Cooking</span>
                </div>

                <div className="flex flex-col items-center gap-2">
                   <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${currentStepIdx >= 2 ? 'bg-green-500 text-white shadow-lg shadow-green-500/50' : 'bg-gray-800 text-gray-500'}`}>
                      <PackageCheck size={16} />
                   </div>
                   <span className={`text-xs font-bold uppercase ${currentStepIdx >= 2 ? 'text-green-500' : 'text-gray-600'}`}>Ready</span>
                </div>
             </div>
          </div>

          <div className="mt-8 border-t border-gray-800 pt-6">
             <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Order Details</h4>
             <ul className="space-y-3">
               {order.items.map(item => (
                 <li key={item._id} className="flex justify-between items-center text-sm">
                   <span className="text-gray-300 font-medium">
                     <span className="text-gray-500 font-bold mr-2">{item.quantity}x</span> 
                     {item.name}
                   </span>
                   <span className="text-gray-400">${item.price.toFixed(2)}</span>
                 </li>
               ))}
             </ul>
             <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-800/50">
               <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">Total Paid</span>
               <span className="text-xl font-bold text-gray-200">${order.totalAmount.toFixed(2)}</span>
             </div>
          </div>
       </div>
    </div>
  );
};

export default OrderTracking;
