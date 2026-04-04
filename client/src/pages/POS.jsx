import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';
import { useCartStore } from '../store/cartStore';
import { Trash2, Plus, Minus, Banknote, CreditCard, QrCode, CheckCircle2, Search } from 'lucide-react';

const POS = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const tableId = searchParams.get('table');
  
  const [products, setProducts] = useState([]);
  const [tableInfo, setTableInfo] = useState(null);
  const [checkoutMode, setCheckoutMode] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  
  const { cart, addToCart, removeFromCart, updateQuantity, clearCart, getCartTotal } = useCartStore();

  useEffect(() => {
    axios.get('http://localhost:5000/api/products')
      .then(res => setProducts(res.data))
      .catch(console.error);

    if (tableId) {
      axios.get('http://localhost:5000/api/tables')
        .then(res => {
          const t = res.data.find(x => x._id === tableId);
          if (t) setTableInfo(t);
        })
        .catch(console.error);
    }
  }, [tableId]);

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    
    try {
      const orderData = {
        table: tableId || null,
        items: cart.map(c => ({
          product: c.product._id,
          name: c.product.name,
          quantity: c.quantity,
          price: c.product.price
        })),
        totalAmount: getCartTotal(),
        paymentMethod: paymentMethod,
        paymentStatus: ['Cash', 'Digital', 'UPI QR'].includes(paymentMethod) ? 'Completed' : 'Pending',
        kitchenStatus: 'To Cook'
      };

      const res = await axios.post('http://localhost:5000/api/orders', orderData);
      setConfirmedOrder(res.data);
      clearCart();
    } catch (error) {
      console.error('Checkout failed', error);
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ['All', ...new Set(products.map(p => p.category))];

  if (confirmedOrder) {
    return (
      <div className="h-full flex items-center justify-center animate-in zoom-in-95">
         <div className="bg-gray-800 border border-gray-700 p-12 rounded shadow-2xl flex flex-col items-center gap-4 text-center max-w-md w-full">
            <CheckCircle2 size={64} className="text-green-500 mb-2" />
            <h2 className="text-3xl font-black text-gray-100 tracking-tight">Order Confirmed!</h2>
            <div className="bg-gray-900 w-full py-4 rounded border border-gray-700 mt-2 mb-2">
               <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-1">Token Number</p>
               <p className="text-4xl font-black text-primary-500">{confirmedOrder.orderNumber}</p>
            </div>
            <p className="text-gray-400 text-sm">Please keep this token for your reference.</p>
            
            <div className="flex gap-3 w-full mt-4">
               <button onClick={() => { setConfirmedOrder(null); setCheckoutMode(false); navigate('/floor'); }} className="btn-outline flex-1 border-gray-600">
                  New Order
               </button>
               <button onClick={() => window.open(`/track?id=${confirmedOrder._id}`, '_blank')} className="btn-primary flex-1 bg-primary-600 shadow-lg shadow-primary-600/30">
                  Track ETA
               </button>
            </div>
         </div>
      </div>
    );
  }

  return (
    <div className="h-full flex gap-4 overflow-hidden">
      {/* Left side: Products Hub */}
      <div className="flex-1 flex flex-col gap-4 overflow-hidden bg-gray-900 rounded p-4 border border-gray-800">
        <div className="flex justify-between items-center bg-gray-800 p-3 rounded border border-gray-700">
           <div className="flex gap-2 relative w-64">
             <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
             <input 
               type="text" 
               placeholder="Search menu..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="bg-gray-900 border border-gray-700 text-white rounded w-full pl-10 pr-3 py-2 text-sm focus:outline-none focus:border-primary-500"
             />
           </div>
           <div className="flex gap-2">
             {categories.map(cat => (
               <button 
                 key={cat} 
                 onClick={() => setActiveCategory(cat)}
                 className={`px-4 py-2 rounded text-sm font-medium transition-colors ${activeCategory === cat ? 'bg-primary-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
               >
                 {cat}
               </button>
             ))}
           </div>
        </div>
        
        <div className="flex-1 overflow-y-auto pr-2">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pb-10">
            {filteredProducts.map(product => (
              <button 
                key={product._id}
                onClick={() => addToCart(product)}
                className="group flex flex-col text-left bg-gray-800 border border-gray-700 rounded overflow-hidden hover:border-primary-500 hover:shadow-lg transition-all h-48"
              >
                <div className="h-32 w-full bg-gray-900 relative">
                  {product.image ? (
                     <img src={product.image} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" alt={product.name} />
                  ) : (
                     <div className="w-full h-full flex flex-col items-center justify-center text-gray-600">
                        <span className="text-4xl">🍽️</span>
                     </div>
                  )}
                  <div className="absolute top-2 right-2 bg-gray-900/80 backdrop-blur-sm text-white px-2 py-1 rounded text-sm font-bold border border-gray-700 shadow-sm">
                    ${product.price.toFixed(2)}
                  </div>
                </div>
                <div className="p-3 flex-1 flex flex-col">
                  <span className="font-semibold text-gray-200 text-sm leading-tight group-hover:text-primary-500 line-clamp-2">{product.name}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right side: Cart & Terminal */}
      <div className="w-[420px] flex flex-col bg-gray-800 rounded border border-gray-700 overflow-hidden shrink-0 shadow-xl">
        <div className="p-4 border-b border-gray-700 bg-gray-900 flex justify-between items-center">
          <h3 className="font-bold text-gray-200">
            {tableInfo ? `Order - ${tableInfo.tableNumber}` : 'Takeaway Order'}
          </h3>
          <span className="bg-gray-800 text-xs px-2 py-1 rounded border border-gray-700 font-bold">{cart.length} Items</span>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {cart.length === 0 ? (
            <div className="text-center text-gray-500 my-auto flex flex-col items-center gap-2">
              <span className="text-4xl text-gray-600">🛒</span>
              Cart is currently empty.
            </div>
          ) : (
            cart.map(item => (
              <div key={item.product._id} className="flex flex-col gap-2 p-3 bg-gray-900 border border-gray-700 rounded group">
                <div className="flex justify-between items-start">
                  <div className="font-semibold text-gray-200 text-sm max-w-[200px] leading-tight">{item.product.name}</div>
                  <div className="text-gray-100 font-bold">${(item.total).toFixed(2)}</div>
                </div>
                <div className="flex justify-between items-center mt-1">
                  <div className="flex items-center bg-gray-800 rounded border border-gray-700 overflow-hidden">
                    <button onClick={() => updateQuantity(item.product._id, -1)} className="px-3 py-1 hover:bg-gray-700 text-gray-400 hover:text-white transition-colors">-</button>
                    <span className="font-medium text-sm w-8 text-center text-gray-200 border-x border-gray-700">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.product._id, 1)} className="px-3 py-1 hover:bg-gray-700 text-gray-400 hover:text-white transition-colors">+</button>
                  </div>
                  <button onClick={() => removeFromCart(item.product._id)} className="p-1.5 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded transition-colors hidden group-hover:block">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Numpad & Checkout Section */}
        <div className="bg-gray-900 border-t border-gray-700 p-4">
          <div className="flex justify-between items-center mb-4 px-2">
            <span className="text-gray-400 font-medium">Total</span>
            <span className="text-3xl font-bold text-primary-500">${getCartTotal().toFixed(2)}</span>
          </div>

          {!checkoutMode ? (
             <div className="flex flex-col gap-3">
              <div className="grid grid-cols-4 gap-2 mb-2">
                  {/* ERP Keypad Simulation */}
                  {[1,2,3,4,5,6,7,8,9].map(num => (
                      <button key={num} className="bg-gray-800 border border-gray-700 p-3 rounded font-bold text-gray-300 hover:bg-gray-700">{num}</button>
                  ))}
                  <button className="bg-gray-800 border border-gray-700 p-3 rounded font-bold text-gray-300 hover:bg-gray-700">0</button>
                  <button className="bg-gray-800 border border-gray-700 p-3 rounded font-bold text-gray-300 hover:bg-gray-700">.</button>
                  <button className="bg-red-500/20 border border-red-500/30 text-red-400 p-3 rounded font-bold hover:bg-red-500/30">C</button>
              </div>
              <button 
                onClick={() => setCheckoutMode(true)} 
                disabled={cart.length === 0}
                className="w-full btn-primary py-4 text-lg mt-1 tracking-wider shadow-lg shadow-primary-500/20"
              >
                PAYMENT -&gt;
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3 animate-in fade-in slide-in-from-right-4">
              <h4 className="font-semibold text-sm text-gray-400 uppercase tracking-wider mb-1">Select Payment Method</h4>
              <div className="grid grid-cols-3 gap-2">
                <button 
                  onClick={() => setPaymentMethod('Cash')}
                  className={`flex flex-col items-center gap-2 p-3 rounded border transition-all ${paymentMethod === 'Cash' ? 'border-primary-500 bg-primary-600/20 text-primary-500' : 'border-gray-700 bg-gray-800 hover:border-gray-600 text-gray-400'}`}
                >
                  <Banknote size={24} /> <span className="text-xs font-bold uppercase">Cash</span>
                </button>
                <button 
                  onClick={() => setPaymentMethod('Digital')}
                  className={`flex flex-col items-center gap-2 p-3 rounded border transition-all ${paymentMethod === 'Digital' ? 'border-primary-500 bg-primary-600/20 text-primary-500' : 'border-gray-700 bg-gray-800 hover:border-gray-600 text-gray-400'}`}
                >
                  <CreditCard size={24} /> <span className="text-xs font-bold uppercase">Card</span>
                </button>
                <button 
                  onClick={() => setPaymentMethod('UPI QR')}
                  className={`flex flex-col items-center gap-2 p-3 rounded border transition-all ${paymentMethod === 'UPI QR' ? 'border-primary-500 bg-primary-600/20 text-primary-500' : 'border-gray-700 bg-gray-800 hover:border-gray-600 text-gray-400'}`}
                >
                  <QrCode size={24} /> <span className="text-xs font-bold uppercase">UPI QR</span>
                </button>
              </div>

              {paymentMethod === 'Digital' && (
                <div className="bg-gray-800 p-4 rounded border border-gray-700 flex flex-col gap-3 my-2 shadow-inner animate-in fade-in slide-in-from-top-2">
                   <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-gray-400 tracking-wider uppercase">Card Number</label>
                      <input type="text" placeholder="0000 0000 0000 0000" className="w-full bg-gray-900 border border-gray-700 text-gray-200 rounded px-3 py-2 focus:outline-none focus:border-primary-500 font-mono tracking-widest text-sm" />
                   </div>
                   <div className="flex gap-3">
                      <div className="flex flex-col gap-1 flex-1">
                         <label className="text-xs font-bold text-gray-400 tracking-wider uppercase">MM/YY</label>
                         <input type="text" placeholder="12/26" className="w-full bg-gray-900 border border-gray-700 text-gray-200 rounded px-3 py-2 focus:outline-none focus:border-primary-500 font-mono tracking-widest text-sm" />
                      </div>
                      <div className="flex flex-col gap-1 flex-1">
                         <label className="text-xs font-bold text-gray-400 tracking-wider uppercase">CVV</label>
                         <input type="text" placeholder="123" className="w-full bg-gray-900 border border-gray-700 text-gray-200 rounded px-3 py-2 focus:outline-none focus:border-primary-500 font-mono tracking-widest text-sm" />
                      </div>
                   </div>
                </div>
              )}

              {paymentMethod === 'UPI QR' && (
                <div className="bg-white p-4 rounded border border-gray-200 flex flex-col items-center my-2 gap-2 shadow-inner animate-in fade-in slide-in-from-top-2">
                   <QRCodeSVG value={`upi://pay?pa=123@ybl.com&pn=OdooCafe&am=${getCartTotal()}`} size={140} />
                   <span className="text-xs font-bold text-gray-500 tracking-wider">SCAN TO PAY ${getCartTotal()}</span>
                </div>
              )}

              <div className="flex gap-2 mt-4">
                <button onClick={() => setCheckoutMode(false)} className="btn-outline flex-1 border-gray-700 hover:bg-gray-800 text-gray-400 hover:text-white">BACK</button>
                <button 
                  onClick={handleCheckout} 
                  disabled={!paymentMethod}
                  className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed bg-green-600 hover:bg-green-500 font-bold tracking-wider shadow-lg shadow-green-600/20"
                >
                  VALIDATE
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default POS;
