import { useState, useEffect } from 'react';
import axios from 'axios';
import { ShoppingCart, Search, Trash2, Plus, Minus, CreditCard, Banknote, User as UserIcon, Tag, Clock, ChevronRight, CheckCircle2, AlertCircle, ShoppingBag } from 'lucide-react';
import io from 'socket.io-client';
import { API_BASE_URL } from '../config';

const CATEGORIES = ['All', 'Beverages', 'Snacks', 'Main Course', 'Dessert'];

const POS = () => {
  const [products, setProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  const fetchProducts = () => {
    axios.get(`${API_BASE_URL}/api/products`)
      .then(res => setProducts(Array.isArray(res.data) ? res.data : []))
      .catch(err => console.error("POS Fetch Err:", err));
  };

  useEffect(() => {
    fetchProducts();
    const socket = io(API_BASE_URL);
    socket.on('product_updated', fetchProducts);
    return () => socket.disconnect();
  }, []);

  const addToCart = (product) => {
    if (!product || !product._id) return;
    const existing = cart.find(item => item._id === product._id);
    if (existing) {
      setCart(cart.map(item => item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const removeFromCart = (id) => {
    const existing = cart.find(item => item._id === id);
    if (!existing) return;
    if (existing.quantity > 1) {
      setCart(cart.map(item => item._id === id ? { ...item, quantity: item.quantity - 1 } : item));
    } else {
      setCart(cart.filter(item => item._id !== id));
    }
  };

  const totalAmount = cart.reduce((sum, item) => sum + (Number(item.price) || 0) * (item.quantity || 1), 0);

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setIsProcessing(true);
    try {
      await axios.post(`${API_BASE_URL}/api/orders`, {
        items: cart.map(i => ({ product: i._id, name: i.name || 'Unknown Item', quantity: i.quantity, price: i.price })),
        totalAmount,
        paymentMethod,
        table: null, // Walk-in takeaway
        kitchenStatus: 'To Cook'
      });
      setCart([]);
      setOrderSuccess(true);
      setTimeout(() => setOrderSuccess(false), 3000);
    } catch (err) {
      console.error("POS Checkout Err:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredProducts = (Array.isArray(products) ? products : []).filter(p => {
    if (!p || p.active === false) return false;
    const prodName = p.name || 'Untitled Item';
    const matchesSearch = prodName.toLowerCase().includes((searchTerm || '').toLowerCase());
    const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="h-full flex flex-col lg:flex-row gap-8 font-inter overflow-hidden pb-6 pr-2">
      {/* Left Section: Product Browser */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="mb-8 flex flex-col md:flex-row gap-4 items-center">
           <div className="relative flex-1 group">
             <Search className="absolute left-4 top-4 text-indigo-500/50 group-focus-within:text-primary-400 transition-colors" size={20} />
             <input 
               type="text" 
               placeholder="Search protocol index or name..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="w-full bg-dark-900/40 border border-indigo-500/10 rounded-[1.25rem] pl-12 pr-4 py-4 text-indigo-100 placeholder:text-indigo-500/30 focus:outline-none focus:border-primary-500/50 focus:ring-4 focus:ring-primary-500/5 transition-all shadow-inner"
             />
           </div>
           <div className="flex items-center gap-2 bg-dark-900/60 p-1.5 rounded-2xl border border-indigo-500/10 shadow-inner">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                    activeCategory === cat 
                      ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-[0_10px_20px_rgba(20,184,166,0.3)]' 
                      : 'text-indigo-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {cat}
                </button>
              ))}
           </div>
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6 pr-2 pb-4 hidden-scrollbar h-0">
          {filteredProducts.map(product => {
            const formattedImage = product.image || '/images/placeholder.jpg';
            return (
              <button 
                key={product._id} 
                onClick={() => addToCart(product)}
                className="glass-panel group flex flex-col p-0 border-indigo-500/10 hover:border-primary-500/40 hover:shadow-[0_20px_50px_rgba(20,184,166,0.15)] transition-all duration-500 relative overflow-hidden bg-dark-900/20"
              >
                <div className="relative h-44 overflow-hidden bg-dark-950">
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-transparent to-transparent z-10 opacity-70"></div>
                  <img src={formattedImage} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 group-hover:scale-110 transition-all duration-1000" alt={product.name || 'product'} onError={e => e.target.src = '/images/placeholder.jpg'} />
                  <div className="absolute top-4 left-4 z-20 bg-dark-950/80 backdrop-blur-xl px-2.5 py-1 rounded-lg border border-white/5 shadow-2xl">
                    <span className="text-[9px] font-black uppercase tracking-[0.2em] text-primary-400">{product.category || 'Item'}</span>
                  </div>
                </div>
                <div className="p-5 flex flex-col gap-1 text-left relative z-10">
                   <h4 className="font-black text-indigo-50 text-sm truncate uppercase tracking-widest group-hover:text-primary-300 transition-colors drop-shadow-sm">{product.name || 'Untitled Protocol'}</h4>
                   <div className="flex items-center justify-between mt-3">
                      <div className="flex flex-col">
                         <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest mb-0.5">Price Point</span>
                         <span className="font-black text-primary-400 text-xl tracking-tighter">₹{(Number(product.price) || 0).toFixed(2)}</span>
                      </div>
                      <div className="w-10 h-10 rounded-2xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center text-primary-400 group-hover:bg-primary-500 group-hover:text-white transition-all shadow-inner group-hover:shadow-[0_0_20px_rgba(20,184,166,0.5)] group-hover:rotate-90">
                         <Plus size={20} />
                      </div>
                   </div>
                </div>
              </button>
            )
          })}
          {filteredProducts.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center h-80 grayscale opacity-20 mt-12 bg-white/5 rounded-[3rem] border border-dashed border-indigo-500/20 transition-all">
               <div className="p-8 bg-dark-950/50 rounded-full mb-6 border border-white/5">
                  <AlertCircle size={64} className="text-indigo-400 animate-pulse" />
               </div>
               <div className="flex flex-col items-center gap-2">
                  <span className="font-black uppercase tracking-[0.5em] text-xs text-indigo-400">Ledger Exhausted</span>
                  <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest">No matching token IDs found</span>
               </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Section: Order Cart Panel */}
      <div className="w-full lg:w-[26rem] flex flex-col gap-6 shrink-0 relative">
        <div className="glass-panel flex-1 flex flex-col p-8 shadow-[0_30px_60px_rgba(0,0,0,0.6)] border-indigo-500/10 relative z-10 bg-dark-900/30 backdrop-blur-3xl rounded-[2.5rem]">
          <div className="flex items-center justify-between mb-8 border-b border-indigo-500/10 pb-6">
             <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-primary-500/10 flex items-center justify-center border border-primary-500/20">
                   <ShoppingCart className="text-primary-400" size={20} />
                </div>
                <div className="flex flex-col">
                   <h3 className="font-black uppercase tracking-[0.2em] text-sm text-indigo-50">Token Registry</h3>
                   <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest">Active Station: TERMINAL_01</span>
                </div>
             </div>
             <button onClick={() => setCart([])} className="text-indigo-500 hover:text-rose-400 text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 border border-indigo-500/10 px-3 py-2 rounded-xl bg-dark-950/50 hover:bg-rose-500/10 hover:border-rose-500/30">
                <Trash2 size={14}/> Reset
             </button>
          </div>

          <div className="flex-1 overflow-y-auto pr-3 min-h-[350px] flex flex-col gap-4 hidden-scrollbar relative">
             <div className="absolute top-1/4 right-0 w-48 h-48 bg-primary-500/5 rounded-full blur-[80px] pointer-events-none animate-pulse"></div>
             {cart.map(item => (
               <div key={item._id} className="flex flex-col gap-4 p-5 rounded-[1.5rem] bg-dark-950/40 border border-indigo-500/5 hover:border-primary-500/20 transition-all duration-300 shadow-inner relative group animate-in slide-in-from-right-8">
                  <div className="flex justify-between items-start">
                     <div className="flex flex-col gap-1 flex-1">
                        <span className="font-black text-xs text-indigo-100 leading-snug group-hover:text-primary-300 transition-colors uppercase tracking-widest">{item.name || 'Untitled'}</span>
                        <span className="text-[9px] text-indigo-500 font-bold uppercase tracking-widest flex items-center gap-2"><Tag size={10} className="text-primary-500"/> ₹{(Number(item.price) || 0).toFixed(2)} unit cost</span>
                     </div>
                     <span className="font-black text-indigo-100 ml-4 tabular-nums">₹{(Number(item.price) * (item.quantity || 1)).toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                     <div className="flex items-center gap-4 bg-dark-950 px-3 py-1.5 rounded-xl shadow-2xl border border-indigo-500/10">
                        <button onClick={() => removeFromCart(item._id)} className="w-8 h-8 flex items-center justify-center text-indigo-400 hover:text-rose-400 transition-all hover:scale-125"><Minus size={16} /></button>
                        <span className="font-black text-primary-400 text-sm min-w-[24px] text-center drop-shadow-[0_0_10px_rgba(45,212,191,0.3)]">{item.quantity}</span>
                        <button onClick={() => addToCart(item)} className="w-8 h-8 flex items-center justify-center text-indigo-400 hover:text-primary-400 transition-all hover:scale-125"><Plus size={16} /></button>
                     </div>
                     <div className="h-0.5 w-12 bg-indigo-500/10 rounded-full"></div>
                  </div>
               </div>
             ))}
             {cart.length === 0 && (
               <div className="flex-1 flex flex-col items-center justify-center text-indigo-500/20 gap-8 grayscale mb-24 animate-pulse">
                  <div className="w-32 h-32 border-2 border-dashed border-indigo-500/10 rounded-full flex items-center justify-center relative">
                    <div className="absolute inset-0 bg-indigo-500/5 rounded-full animate-ping opacity-20"></div>
                    <ShoppingBag size={48} className="opacity-10" />
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <p className="text-[10px] font-black uppercase tracking-[0.6em] ml-[0.6em]">Terminal Idle</p>
                    <p className="text-[8px] font-bold opacity-30 uppercase tracking-[0.2em]">Awaiting Token Input</p>
                  </div>
               </div>
             )}
          </div>

          <div className="mt-8 pt-8 border-t border-indigo-500/10 flex flex-col gap-8 relative z-10">
             <div className="flex flex-col gap-3">
                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500">
                   <span>Gross Value</span>
                   <span>₹{(totalAmount * 0.95).toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500">
                   <span>Service Tax (5%)</span>
                   <span>₹{(totalAmount * 0.05).toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center mt-3 pt-6 border-t border-indigo-500/20">
                   <div className="flex flex-col">
                      <span className="font-black text-indigo-500 tracking-[0.4em] uppercase text-[9px] mb-1">Final Settlement</span>
                      <span className="font-black text-indigo-200 tracking-widest uppercase text-xs">Total Credits Due</span>
                   </div>
                   <span className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-accent-400 drop-shadow-[0_0_20px_rgba(20,184,166,0.3)] tabular-nums">₹{totalAmount.toFixed(2)}</span>
                </div>
             </div>

             <div className="flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-4">
                   <button onClick={() => setPaymentMethod('Cash')} className={`flex items-center justify-center gap-3 py-4 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] transition-all duration-300 ${paymentMethod === 'Cash' ? 'bg-primary-500 text-dark-950 shadow-[0_0_30px_rgba(20,184,166,0.4)] scale-[1.02]' : 'bg-dark-950/50 text-indigo-500 hover:text-indigo-200 hover:bg-dark-900 border border-indigo-500/10 shadow-inner'}`}>
                      <Banknote size={18} /> Cash
                   </button>
                   <button onClick={() => setPaymentMethod('Digital')} className={`flex items-center justify-center gap-3 py-4 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] transition-all duration-300 ${paymentMethod === 'Digital' ? 'bg-accent-500 text-white shadow-[0_0_30px_rgba(168,85,247,0.4)] scale-[1.02]' : 'bg-dark-950/50 text-indigo-500 hover:text-indigo-200 hover:bg-dark-900 border border-indigo-500/10 shadow-inner'}`}>
                      <CreditCard size={18} /> Digital
                   </button>
                </div>
                
                <button 
                  onClick={handleCheckout}
                  disabled={cart.length === 0 || isProcessing}
                  className={`w-full py-5 rounded-[1.5rem] font-black uppercase tracking-[0.4em] text-[11px] flex items-center justify-center gap-4 transition-all duration-500 relative overflow-hidden group/btn ${
                    cart.length > 0 
                      ? 'bg-gradient-to-r from-primary-500 via-primary-400 to-accent-500 text-white shadow-[0_20px_40px_rgba(20,184,166,0.3)] hover:shadow-[0_20px_60px_rgba(20,184,166,0.5)] hover:-translate-y-1.5 active:scale-[0.98]' 
                      : 'bg-indigo-500/5 text-indigo-500/20 cursor-not-allowed border border-indigo-500/5'
                  }`}
                >
                   {isProcessing ? 'Synchronizing...' : orderSuccess ? <><CheckCircle2 size={24} className="text-white animate-in zoom-in" /> Validated</> : <><div className="flex items-center gap-4">Submit Token <ChevronRight size={20} className="group-hover/btn:translate-x-1.5 transition-transform" /></div></>}
                   <div className="absolute inset-0 bg-white/20 transform -translate-x-full group-hover:translate-x-full transition-transform duration-1500 skew-x-[45deg] pointer-events-none opacity-30"></div>
                </button>
             </div>
          </div>
        </div>

        <div className="absolute -left-16 top-32 hidden 2xl:flex flex-col gap-6 text-indigo-600/30 font-black text-[9px] uppercase vertical-text tracking-[0.6em]">
           <span>PROTOCOL_ALPHA_7</span>
           <div className="w-[1px] h-20 bg-gradient-to-b from-transparent via-indigo-500/20 to-transparent mx-auto my-2"></div>
           <span>UPTIME_VERIFIED</span>
        </div>
      </div>
    </div>
  );
};

export default POS;
