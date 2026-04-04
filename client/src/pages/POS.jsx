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
         <div className="glass-panel p-12 flex flex-col items-center gap-4 text-center max-w-md w-full">
            <CheckCircle2 size={64} className="text-primary-500 mb-2 drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
            <h2 className="text-3xl font-black text-white tracking-tight">Order Confirmed!</h2>
            <div className="bg-dark-900/50 backdrop-blur-sm w-full py-6 rounded-2xl border border-white/10 mt-2 mb-2 shadow-inner">
               <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Token Number</p>
               <p className="text-5xl font-black text-primary-500 drop-shadow-md">{confirmedOrder.orderNumber}</p>
            </div>
            
            <div className="flex gap-3 w-full mt-4">
               <button onClick={() => { setConfirmedOrder(null); setCheckoutMode(false); navigate('/floor'); }} className="btn-outline flex-1 border-slate-600 hover:bg-slate-700/50">
                  New Order
               </button>
               <button onClick={() => window.open(`/track?id=${confirmedOrder._id}`, '_blank')} className="btn-primary flex-1 shadow-lg shadow-primary-500/30 font-bold tracking-wide">
                  Track ETA
               </button>
            </div>
         </div>
      </div>
    );
  }

  return (
    <div className="h-full flex gap-4 overflow-hidden p-2">
      {/* Left side: Products Hub */}
      <div className="flex-1 flex flex-col gap-4 overflow-hidden glass-panel p-4">
        <div className="flex justify-between items-center bg-white/5 backdrop-blur-md p-3 rounded-2xl border border-white/10 shadow-lg">
           <div className="flex gap-2 relative w-72">
             <Search className="absolute left-4 top-3 text-slate-400" size={18} />
             <input 
               type="text" 
               placeholder="Search menu..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="bg-dark-900/50 backdrop-blur-sm border border-slate-700/50 text-white rounded-xl w-full pl-11 pr-4 py-2.5 text-sm focus:outline-none focus:border-primary-500 transition-all shadow-inner"
             />
           </div>
           <div className="flex gap-2 items-center">
             <div className="flex gap-1 overflow-x-auto max-w-[400px] hidden-scrollbar">
               {categories.map(cat => (
                 <button 
                   key={cat} 
                   onClick={() => setActiveCategory(cat)}
                   className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 whitespace-nowrap ${activeCategory === cat ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/30' : 'bg-dark-900/50 border border-white/5 text-slate-300 hover:bg-white/10'}`}
                 >
                   {cat}
                 </button>
               ))}
             </div>
             <div className="w-px h-8 bg-slate-700 mx-2"></div>
             <button 
                onClick={() => navigate('/products')}
                className="btn-primary flex justify-center items-center gap-1 shrink-0 text-sm py-2"
             >
                <Plus size={16}/> Add Item
             </button>
           </div>
        </div>
        
        <div className="flex-1 overflow-y-auto pr-2 hidden-scrollbar">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pb-10">
            {filteredProducts.map(product => (
              <button 
                key={product._id}
                onClick={() => addToCart(product)}
                className="group relative flex flex-col text-left rounded-3xl overflow-hidden transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.5)] border border-white/5 hover:border-white/20 h-56 w-full bg-dark-900 shadow-xl"
              >
                <div className="absolute inset-0 w-full h-full">
                  {product.image ? (
                     <img src={product.image} className="w-full h-full object-cover opacity-70 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700" alt={product.name} />
                  ) : (
                     <div className="w-full h-full bg-gradient-to-br from-dark-800 to-dark-900 flex items-center justify-center">
                        <span className="text-4xl opacity-50">🍽️</span>
                     </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
                </div>
                
                <div className="absolute top-3 right-3 bg-dark-900/80 backdrop-blur-md text-white px-3 py-1.5 rounded-xl text-sm font-black border border-white/10 shadow-lg">
                  ${product.price.toFixed(2)}
                </div>

                <div className="absolute inset-x-0 bottom-0 p-4 flex flex-col z-10 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                  <span className="font-black text-white text-lg leading-tight drop-shadow-md">{product.name}</span>
                  <div className="flex items-center justify-between mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-75">
                    <span className="text-primary-400 font-bold text-xs tracking-widest uppercase bg-primary-900/50 px-2 py-0.5 rounded-md backdrop-blur-sm border border-primary-500/30">{product.category}</span>
                    <span className="text-white text-xs bg-dark-800/80 px-2 py-1 rounded-lg backdrop-blur-sm shadow-inner"><Plus size={14}/></span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right side: Cart & Terminal */}
      <div className="w-[420px] flex flex-col glass-panel shrink-0">
        <div className="p-5 border-b border-white/10 bg-white/5 backdrop-blur-md flex justify-between items-center rounded-t-2xl">
          <h3 className="font-bold text-gray-200">
            {tableInfo ? `Order - ${tableInfo.tableNumber}` : 'Takeaway Order'}
          </h3>
          <span className="bg-dark-900/80 text-xs px-3 py-1.5 rounded-xl border border-white/10 font-bold shadow-inner text-slate-300 tracking-wider">{cart.length} ITEMS</span>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 hidden-scrollbar">
          {cart.length === 0 ? (
            <div className="text-center text-gray-500 my-auto flex flex-col items-center gap-4">
              <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center border border-white/10">
                <span className="text-4xl opacity-50">🛒</span>
              </div>
              <span className="text-sm font-medium tracking-wide">Cart is currently empty.</span>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.product._id} className="flex flex-col gap-2 p-4 bg-dark-900/40 backdrop-blur-sm border border-white/5 rounded-2xl group hover:border-primary-500/50 transition-all">
                <div className="flex justify-between items-start">
                  <div className="font-black text-slate-100 text-sm max-w-[200px] leading-tight">{item.product.name}</div>
                  <div className="text-primary-400 font-black">${(item.total).toFixed(2)}</div>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <div className="flex items-center bg-dark-800/80 rounded-xl border border-white/5 overflow-hidden shadow-inner">
                    <button onClick={() => updateQuantity(item.product._id, -1)} className="px-3 py-1.5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors">-</button>
                    <span className="font-bold text-sm w-10 text-center text-slate-100 border-x border-white/5">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.product._id, 1)} className="px-3 py-1.5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors">+</button>
                  </div>
                  <button onClick={() => removeFromCart(item.product._id)} className="p-2 text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all opacity-0 group-hover:opacity-100 border border-transparent hover:border-rose-500/30">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Numpad & Checkout Section */}
        <div className="bg-white/5 backdrop-blur-xl border-t border-white/10 p-5 rounded-b-2xl">
          <div className="flex justify-between items-center mb-5 px-2 bg-dark-900/40 p-4 rounded-2xl border border-white/5 shadow-inner">
            <span className="text-slate-400 font-bold uppercase tracking-widest text-xs">Total Amount</span>
            <span className="text-4xl font-black text-primary-500 drop-shadow-md">${getCartTotal().toFixed(2)}</span>
          </div>

          {!checkoutMode ? (
             <div className="flex flex-col gap-3">
              <div className="grid grid-cols-4 gap-2 mb-2">
                  {/* ERP Keypad Simulation */}
                  {[1,2,3,4,5,6,7,8,9].map(num => (
                      <button key={num} className="bg-dark-900/60 backdrop-blur-md border border-white/5 p-4 rounded-xl font-bold text-slate-300 hover:bg-primary-600 hover:text-white hover:border-primary-500 transition-all shadow-sm text-lg">{num}</button>
                  ))}
                  <button className="bg-dark-900/60 backdrop-blur-md border border-white/5 p-4 rounded-xl font-bold text-slate-300 hover:bg-primary-600 hover:text-white hover:border-primary-500 transition-all shadow-sm text-lg">0</button>
                  <button className="bg-dark-900/60 backdrop-blur-md border border-white/5 p-4 rounded-xl font-bold text-slate-300 hover:bg-primary-600 hover:text-white hover:border-primary-500 transition-all shadow-sm text-lg">.</button>
                  <button className="bg-rose-500/10 border border-rose-500/30 text-rose-400 p-4 rounded-xl font-black hover:bg-rose-500 hover:text-white transition-all shadow-sm text-lg">C</button>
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
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${paymentMethod === 'Cash' ? 'border-primary-500 bg-primary-600/20 text-primary-500 shadow-[0_0_15px_rgba(16,185,129,0.2)]' : 'border-white/10 bg-dark-900/50 hover:border-white/20 text-gray-400 hover:bg-white/5'}`}
                >
                  <Banknote size={24} /> <span className="text-xs font-bold uppercase tracking-wider">Cash</span>
                </button>
                <button 
                  onClick={() => setPaymentMethod('Digital')}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${paymentMethod === 'Digital' ? 'border-primary-500 bg-primary-600/20 text-primary-500 shadow-[0_0_15px_rgba(16,185,129,0.2)]' : 'border-white/10 bg-dark-900/50 hover:border-white/20 text-gray-400 hover:bg-white/5'}`}
                >
                  <CreditCard size={24} /> <span className="text-xs font-bold uppercase tracking-wider">Card</span>
                </button>
                <button 
                  onClick={() => setPaymentMethod('UPI QR')}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${paymentMethod === 'UPI QR' ? 'border-primary-500 bg-primary-600/20 text-primary-500 shadow-[0_0_15px_rgba(16,185,129,0.2)]' : 'border-white/10 bg-dark-900/50 hover:border-white/20 text-gray-400 hover:bg-white/5'}`}
                >
                  <QrCode size={24} /> <span className="text-xs font-bold uppercase tracking-wider">UPI QR</span>
                </button>
              </div>

              {paymentMethod === 'Digital' && (
                <div className="bg-dark-900/60 p-4 rounded-xl border border-white/5 flex flex-col gap-3 my-2 shadow-inner animate-in fade-in slide-in-from-top-2">
                   <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-gray-400 tracking-wider uppercase">Card Number</label>
                      <input type="text" placeholder="0000 0000 0000 0000" className="w-full bg-dark-800 border border-white/10 text-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:border-primary-500 font-mono tracking-widest text-sm transition-colors" />
                   </div>
                   <div className="flex gap-3">
                      <div className="flex flex-col gap-1 flex-1">
                         <label className="text-xs font-bold text-gray-400 tracking-wider uppercase">MM/YY</label>
                         <input type="text" placeholder="12/26" className="w-full bg-dark-800 border border-white/10 text-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:border-primary-500 font-mono tracking-widest text-sm transition-colors" />
                      </div>
                      <div className="flex flex-col gap-1 flex-1">
                         <label className="text-xs font-bold text-gray-400 tracking-wider uppercase">CVV</label>
                         <input type="text" placeholder="123" className="w-full bg-dark-800 border border-white/10 text-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:border-primary-500 font-mono tracking-widest text-sm transition-colors" />
                      </div>
                   </div>
                </div>
              )}

              {paymentMethod === 'UPI QR' && (
                <div className="bg-white p-6 rounded-xl border border-white/10 flex flex-col items-center my-2 gap-3 shadow-xl animate-in fade-in slide-in-from-top-2 relative overflow-hidden">
                   <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(0,0,0,0.05)_50%,transparent_75%,transparent_100%)] bg-[length:20px_20px]"></div>
                   <div className="bg-white p-2 rounded-xl shadow-sm z-10">
                     <QRCodeSVG value={`upi://pay?pa=123@ybl.com&pn=OdooCafe&am=${getCartTotal()}`} size={140} />
                   </div>
                   <span className="text-xs font-black text-slate-800 tracking-widest uppercase z-10 bg-slate-100 px-3 py-1 rounded-full">SCAN TO PAY ${getCartTotal()}</span>
                </div>
              )}

              <div className="flex gap-2 mt-4">
                <button onClick={() => setCheckoutMode(false)} className="btn-outline flex-1 border-white/10 hover:bg-white/5 text-slate-300">BACK</button>
                <button 
                  onClick={handleCheckout} 
                  disabled={!paymentMethod}
                  className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed font-bold tracking-wider shadow-lg shadow-primary-500/20"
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
