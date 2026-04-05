import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';
import io from 'socket.io-client';
import {
  ShoppingCart, Search, Trash2, Plus, Minus, CreditCard, Banknote,
  CheckCircle2, AlertCircle, ShoppingBag, QrCode, Smartphone, ChevronRight,
  X, Shield, Wifi, RefreshCw, Settings, LayoutGrid, ArrowLeft, Monitor,
  Layers, ChevronDown
} from 'lucide-react';
import { API_BASE_URL } from '../config';

const CAT_EMOJI  = { All: '🍽️', Beverages: '☕', Snacks: '🍟', 'Main Course': '🍛', Dessert: '🍮' };
const CATEGORIES = ['All', 'Beverages', 'Snacks', 'Main Course', 'Dessert'];
const CAT_COLOR  = { Beverages: '#b07a5a', Snacks: '#8a9a5a', 'Main Course': '#9a5a5a', Dessert: '#7a5a9a' };

// ─── UPI QR Confirmation modal ─────────────────────────────────────────────
const UPIModal = ({ amount, upiId, upiName, onConfirm, onCancel }) => (
  <div className="fixed inset-0 bg-dark-950/85 backdrop-blur-lg z-[200] flex items-center justify-center p-4 animate-in fade-in duration-150">
    <div className="glass-panel w-full max-w-sm p-7 flex flex-col items-center gap-5 border border-accent-500/25 shadow-2xl animate-in zoom-in-95 duration-150">
      <div className="text-center">
        <p className="text-xs font-medium text-accent-400 uppercase tracking-widest mb-1">UPI Payment</p>
        <h3 className="text-3xl font-bold text-slate-100">₹{amount}</h3>
        <p className="text-sm text-slate-400 mt-1">{upiName || 'Odoo Cafe'}</p>
      </div>

      {/* Real UPI QR Code */}
      <div className="relative">
        <div className="p-4 bg-white rounded-2xl shadow-xl">
          <QRCodeSVG
            value={`upi://pay?pa=${encodeURIComponent(upiId || '123@ybl.com')}&pn=${encodeURIComponent(upiName || 'Odoo Cafe')}&am=${amount}&cu=INR`}
            size={160}
            level="H"
            includeMargin={false}
          />
        </div>
        <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-accent-600 text-white text-[11px] font-bold px-3 py-0.5 rounded-full shadow border border-accent-400/30 whitespace-nowrap">
          ₹{amount} · {upiId || '123@ybl.com'}
        </div>
      </div>

      <div className="flex flex-col items-center gap-1.5 mt-2">
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <Smartphone size={12} className="text-accent-400" /> Scan with any UPI app
        </div>
        <div className="flex items-center gap-2">
          {['GPay','PhonePe','Paytm'].map(a=>(
            <span key={a} className="text-[10px] text-slate-500 bg-dark-800 px-2 py-0.5 rounded-md border border-white/6">{a}</span>
          ))}
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-1">
          <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" /> Awaiting payment…
        </div>
      </div>

      <div className="flex gap-3 w-full mt-1">
        <button onClick={onCancel}
          className="flex-1 py-2.5 rounded-xl text-sm font-medium text-slate-400 border border-white/10 hover:border-rose-500/30 hover:text-rose-400 transition-all">
          Cancel
        </button>
        <button onClick={onConfirm}
          className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-md">
          ✓ Confirmed
        </button>
      </div>
      <div className="flex items-center gap-1 text-[10px] text-slate-600"><Shield size={10}/> Secured by UPI Protocol</div>
    </div>
  </div>
);

// ─── Order success confirmation screen ─────────────────────────────────────
const SuccessScreen = ({ order, onDismiss }) => (
  <div className="fixed inset-0 bg-dark-950/90 backdrop-blur-xl z-[300] flex items-center justify-center p-4 cursor-pointer animate-in fade-in duration-200" onClick={onDismiss}>
    <div className="glass-panel w-full max-w-sm p-8 flex flex-col items-center gap-5 border border-emerald-500/25 shadow-2xl text-center animate-in zoom-in-95 duration-200" onClick={e=>e.stopPropagation()}>
      <div className="w-20 h-20 rounded-full bg-emerald-500/15 flex items-center justify-center border border-emerald-500/25">
        <CheckCircle2 size={40} className="text-emerald-400" />
      </div>
      <div>
        <h3 className="text-xl font-bold text-slate-100 mb-1">Order Placed!</h3>
        <p className="text-sm text-slate-400">{order?.orderNumber && `#${order.orderNumber} ·`} Sent to kitchen</p>
      </div>
      <div className="flex flex-col gap-2 w-full text-sm">
        <div className="flex justify-between py-2 border-b border-white/6">
          <span className="text-slate-400">Payment</span>
          <span className="font-medium text-slate-200">{order?.paymentMethod || '—'}</span>
        </div>
        <div className="flex justify-between py-2">
          <span className="text-slate-400">Total</span>
          <span className="font-bold text-primary-400 text-lg">₹{(Number(order?.totalAmount)||0).toFixed(2)}</span>
        </div>
      </div>
      <button onClick={onDismiss}
        className="w-full py-3 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-semibold text-sm transition-all">
        Back to Floor
      </button>
      <p className="text-xs text-slate-600">Tap anywhere or click button to return</p>
    </div>
  </div>
);

// ─── Variant selector modal ─────────────────────────────────────────────────
const VariantModal = ({ product, onAdd, onClose }) => {
  const [selected, setSelected] = useState({});

  const allSelected = product.variants.every(v => selected[v.attribute] !== undefined);
  const extraTotal  = Object.values(selected).reduce((s, ep) => s + (ep||0), 0);
  const finalPrice  = (Number(product.price)||0) + extraTotal;

  const handleAdd = () => {
    if (!allSelected) return;
    const variantLabel = Object.entries(selected).map(([k,v])=>`${k}: ${product.variants.find(vv=>vv.attribute===k)?.values.find(vvv=>vvv.extraPrice===v)?.label||v}`).join(', ');
    onAdd({ ...product, price: finalPrice, variantLabel, name: `${product.name} (${variantLabel})` });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-dark-950/80 backdrop-blur-lg z-[200] flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="glass-panel w-full max-w-sm p-6 border border-white/12 shadow-2xl animate-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-semibold text-slate-100">{product.name}</h3>
            <p className="text-sm text-slate-400">Select options</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-100 transition-colors"><X size={20}/></button>
        </div>

        <div className="flex flex-col gap-4 mb-5">
          {product.variants.map(v => (
            <div key={v.attribute}>
              <p className="text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">{v.attribute}</p>
              <div className="flex flex-wrap gap-2">
                {v.values.map(val => (
                  <button key={val.label}
                    onClick={() => setSelected(prev => ({ ...prev, [v.attribute]: val.extraPrice }))}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all
                      ${selected[v.attribute] === val.extraPrice
                        ? 'bg-primary-600/80 text-white border-primary-500/50'
                        : 'text-slate-400 border-white/10 hover:border-white/20 hover:text-slate-200 bg-dark-900/60'}`}>
                    {val.label}{val.extraPrice > 0 && <span className="ml-1 text-primary-300">+₹{val.extraPrice}</span>}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between mb-4 p-3 bg-dark-900/60 rounded-xl border border-white/6">
          <span className="text-sm text-slate-400">Final Price</span>
          <span className="text-lg font-bold text-primary-400">₹{finalPrice.toFixed(2)}</span>
        </div>

        <button onClick={handleAdd} disabled={!allSelected}
          className="w-full py-3 rounded-xl font-semibold text-sm bg-primary-600 hover:bg-primary-500 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-all">
          Add to Order
        </button>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
const POS = () => {
  const [products, setProducts]           = useState([]);
  const [settings, setSettings]           = useState(null);
  const [activeSession, setActiveSession] = useState(null);
  const [category, setCategory]           = useState('All');
  const [search, setSearch]               = useState('');
  const [cart, setCart]                   = useState([]);
  const [payMethod, setPayMethod]         = useState('cash');
  const [paySubMethod, setPaySubMethod]   = useState('UPI');
  const [cardData, setCardData]           = useState({ number:'', expiry:'', cvv:'', name:'' });
  const [isProcessing, setIsProcessing]   = useState(false);
  const [showUpiModal, setShowUpiModal]   = useState(false);
  const [successOrder, setSuccessOrder]   = useState(null);
  const [variantProduct, setVariantProduct] = useState(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tableId = searchParams.get('table');

  const fetchAll = useCallback(async () => {
    try {
      const [pRes, sRes, sesRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/products`),
        axios.get(`${API_BASE_URL}/api/settings`),
        axios.get(`${API_BASE_URL}/api/sessions/active`),
      ]);
      setProducts(Array.isArray(pRes.data) ? pRes.data : []);
      setSettings(sRes.data);
      setActiveSession(sesRes.data);
      // Set default payment method to first enabled one
      const enabled = (sRes.data?.paymentMethods||[]).filter(m=>m.enabled);
      if (enabled.length) setPayMethod(enabled[0].id);
    } catch (e) { console.error(e); }
  }, []);

  useEffect(() => {
    fetchAll();
    const s = io(API_BASE_URL);
    s.on('product_updated', fetchAll);
    return () => s.disconnect();
  }, [fetchAll]);

  const enabledMethods = (settings?.paymentMethods||[]).filter(m => m.enabled);

  const addToCart = (product) => {
    if (!product?._id) return;
    // If product has variants, show variant selector first
    if (product.variants?.length) { setVariantProduct(product); return; }
    setCart(prev => {
      const ex = prev.find(i => i._id === product._id && !i.variantLabel);
      return ex ? prev.map(i => i._id === product._id && !i.variantLabel ? { ...i, quantity: i.quantity+1 } : i)
                : [...prev, { ...product, quantity: 1 }];
    });
  };

  const addVariantToCart = (product) => {
    setCart(prev => {
      const key = product._id + (product.variantLabel||'');
      const ex  = prev.find(i => i._id === product._id && i.variantLabel === product.variantLabel);
      return ex ? prev.map(i => i._id === product._id && i.variantLabel === product.variantLabel ? { ...i, quantity: i.quantity+1 } : i)
                : [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id, variantLabel) => {
    setCart(prev => {
      const ex = prev.find(i => i._id === id && i.variantLabel === variantLabel);
      if (!ex) return prev;
      return ex.quantity > 1
        ? prev.map(i => i._id === id && i.variantLabel === variantLabel ? { ...i, quantity: i.quantity-1 } : i)
        : prev.filter(i => !(i._id === id && i.variantLabel === variantLabel));
    });
  };

  const subtotal    = cart.reduce((s,i) => s + (Number(i.price)||0) * i.quantity, 0);
  const taxRate     = settings?.taxRate ?? 5;
  const tax         = subtotal * taxRate / 100;
  const totalAmount = subtotal + tax;
  const itemCount   = cart.reduce((s,i) => s + i.quantity, 0);

  // Bypass payment — single click places order directly
  const handleCheckout = async () => {
    if (!cart.length || isProcessing) return;
    await submitOrder('Cash'); // default — bypasses payment gate for speed
  };

  // Auto-simulate kitchen flow for demo purposes
  const simulateKitchen = (orderId) => {
    // After 5s → Preparing
    setTimeout(async () => {
      try { await axios.put(`${API_BASE_URL}/api/orders/${orderId}`, { kitchenStatus: 'Preparing' }); } catch {}
      // After 15 more seconds → Ready (📦 shows on floor plan)
      setTimeout(async () => {
        try { await axios.put(`${API_BASE_URL}/api/orders/${orderId}`, { kitchenStatus: 'Ready' }); } catch {}
        // After 5 more seconds → Completed (table goes back to Available)
        setTimeout(async () => {
          try { await axios.put(`${API_BASE_URL}/api/orders/${orderId}`, { kitchenStatus: 'Completed' }); } catch {}
        }, 7000);
      }, 12000);
    }, 5000);
  };

  const submitOrder = async (method) => {
    setIsProcessing(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/api/orders`, {
        items: cart.map(i => ({ product: i._id, name: i.name||'Item', quantity: i.quantity, price: i.price })),
        totalAmount: subtotal,
        paymentMethod: method,
        paymentStatus: 'Completed',
        table: tableId || null,
        session: activeSession?._id || null,
        kitchenStatus: 'To Cook',
      });
      setCart([]);
      setSuccessOrder(res.data);
      // Auto-simulate kitchen progression (demo mode)
      if (res.data?._id) simulateKitchen(res.data._id);
    } catch (e) { console.error(e); }
    finally { setIsProcessing(false); }
  };

  const handleUpiConfirm = async () => {
    setShowUpiModal(false);
    await submitOrder('Digital - UPI');
  };

  const handleSuccessDismiss = () => {
    setSuccessOrder(null);
    navigate('/floor');
  };

  const filtered = products.filter(p => {
    if (!p || p.active === false) return false;
    return (p.name||'').toLowerCase().includes(search.toLowerCase()) &&
      (category === 'All' || p.category === category);
  });

  const inputCls = `w-full bg-dark-900/80 border border-white/8 rounded-xl px-4 py-2.5 text-slate-100 text-sm
    focus:outline-none focus:border-primary-500/50 focus:ring-2 focus:ring-primary-500/8 transition-all placeholder:text-slate-600`;

  const PAYMENT_ICONS = { cash: Banknote, digital: CreditCard, upi: QrCode };
  const PAYMENT_LABELS = { cash: 'Cash', digital: 'Digital', upi: 'UPI / QR' };

  return (
    <div className="h-full flex flex-col overflow-hidden">

      {/* ── Top Menu Bar ── */}
      <div className="shrink-0 flex items-center justify-between px-4 py-2 mb-3 bg-dark-900/50 backdrop-blur-sm rounded-xl border border-white/6">
        <div className="flex items-center gap-1">
          <button onClick={() => navigate('/floor')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-100 hover:bg-white/6 transition-all">
            <LayoutGrid size={14} /> Floor Plan
          </button>
          <button onClick={() => navigate('/session')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-100 hover:bg-white/6 transition-all">
            <ShoppingCart size={14} /> Register
          </button>
          {tableId && (
            <span className="text-xs text-primary-400 bg-primary-500/10 border border-primary-500/20 px-2.5 py-1 rounded-lg">
              Table {tableId.slice(-4).toUpperCase()}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          {activeSession && (
            <span className="text-[11px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/15 px-2 py-0.5 rounded-md flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Session Active
            </span>
          )}
          <button onClick={fetchAll} title="Reload Data"
            className="p-1.5 rounded-lg text-slate-500 hover:text-primary-400 hover:bg-white/6 transition-all">
            <RefreshCw size={14} />
          </button>
          <button onClick={() => navigate('/settings')} title="Backend Config"
            className="p-1.5 rounded-lg text-slate-500 hover:text-primary-400 hover:bg-white/6 transition-all">
            <Settings size={14} />
          </button>
          <button onClick={() => window.open('/display','_blank')} title="Customer Display"
            className="p-1.5 rounded-lg text-slate-500 hover:text-primary-400 hover:bg-white/6 transition-all">
            <Monitor size={14} />
          </button>
          <button onClick={() => navigate('/session')} title="Close Register"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all">
            <X size={13} /> Close
          </button>
        </div>
      </div>

      {/* ── Main Area ── */}
      <div className="flex-1 flex flex-col lg:flex-row gap-4 overflow-hidden">

        {/* LEFT: Products */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Search + filter */}
          <div className="mb-3 flex flex-col sm:flex-row gap-2.5 shrink-0">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3.5 top-3 text-slate-500" />
              <input type="text" placeholder="Search menu..." value={search} onChange={e => setSearch(e.target.value)}
                className={inputCls + ' pl-10'} />
            </div>
            <div className="flex items-center gap-1 bg-dark-900/60 p-1 rounded-xl border border-white/6 overflow-x-auto">
              {CATEGORIES.map(cat => (
                <button key={cat} onClick={() => setCategory(cat)}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap transition-all
                    ${category===cat ? 'bg-primary-600/80 text-white' : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'}`}>
                  {CAT_EMOJI[cat]} {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Grid */}
          <div className="flex-1 overflow-y-auto h-0 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3 pb-2 pr-1">
            {filtered.map(product => {
              const inCart   = cart.find(i => i._id === product._id);
              const hasVariants = product.variants?.length > 0;

              return (
                <button key={product._id} onClick={() => addToCart(product)}
                  className="group relative flex flex-col rounded-2xl overflow-hidden border border-white/8
                    hover:border-white/18 transition-all duration-200 hover:shadow-lg hover:-translate-y-px
                    bg-dark-800/60 backdrop-blur-sm text-left cursor-pointer">
                  {/* Image */}
                  <div className="relative overflow-hidden" style={{height:'130px'}}>
                    <img src={product.image||'/images/placeholder.jpg'} alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-400 group-hover:scale-105"
                      onError={e=>{e.target.onerror=null;e.target.style.display='none';}} />
                    <div className="absolute inset-0 bg-gradient-to-t from-dark-950/85 via-dark-950/15 to-transparent"/>
                    <span className="absolute top-2 left-2 text-[10px] font-medium px-2 py-0.5 rounded-md text-white/85"
                      style={{backgroundColor:(CAT_COLOR[product.category]||'#5a6a7a')+'cc'}}>
                      {product.category}
                    </span>
                    {inCart && (
                      <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary-500 text-white text-[10px] font-bold flex items-center justify-center">
                        {inCart.quantity}
                      </span>
                    )}
                    {hasVariants && (
                      <span className="absolute bottom-2 left-2 flex items-center gap-1 text-[9px] text-white/70 bg-black/40 px-1.5 py-0.5 rounded-md">
                        <Layers size={9}/> Options
                      </span>
                    )}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <div className="w-9 h-9 rounded-xl bg-primary-600/85 backdrop-blur-sm flex items-center justify-center border border-primary-400/30">
                        <Plus size={18} className="text-white"/>
                      </div>
                    </div>
                  </div>
                  {/* Info */}
                  <div className="p-2.5 flex flex-col gap-1">
                    <h4 className="text-[12px] font-semibold text-slate-100 leading-tight truncate group-hover:text-primary-300 transition-colors">
                      {product.name}
                    </h4>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-primary-400">₹{(Number(product.price)||0).toFixed(0)}</span>
                      <div className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-all
                        ${inCart ? 'bg-primary-600 border-primary-500' : 'bg-white/5 border-white/10 group-hover:bg-primary-500/20 group-hover:border-primary-500/40'}`}>
                        <Plus size={13} className={inCart ? 'text-white' : 'text-slate-400 group-hover:text-primary-400'}/>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
            {filtered.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center h-48 opacity-20 gap-3">
                <AlertCircle size={40}/><p className="text-sm">No items found</p>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Cart & Payment */}
        <div className="w-full lg:w-[22rem] xl:w-[23rem] flex flex-col shrink-0 gap-3 overflow-hidden">
          <div className="flex-1 glass-panel flex flex-col overflow-hidden shadow-xl">

            {/* Cart header */}
            <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-white/6">
              <div className="flex items-center gap-2">
                <div className="relative w-8 h-8 rounded-lg bg-primary-600/15 border border-primary-500/20 flex items-center justify-center">
                  <ShoppingCart size={15} className="text-primary-400"/>
                  {itemCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary-500 text-white text-[9px] font-bold flex items-center justify-center">
                      {itemCount}
                    </span>
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-100">Your Order</p>
                  {tableId && <p className="text-[11px] text-slate-500">Table {tableId.slice(-4).toUpperCase()}</p>}
                </div>
              </div>
              {cart.length > 0 && (
                <button onClick={() => setCart([])} className="text-xs text-slate-500 hover:text-rose-400 transition-colors flex items-center gap-1">
                  <Trash2 size={12}/> Clear
                </button>
              )}
            </div>

            {/* Cart items */}
            <div className="flex-1 overflow-y-auto px-3 py-2 flex flex-col gap-2 min-h-0">
              {cart.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center py-10 opacity-20 gap-3">
                  <ShoppingBag size={36}/><p className="text-sm">Tap items to add</p>
                </div>
              ) : (
                cart.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 p-2 rounded-xl bg-dark-900/60 border border-white/5 hover:border-white/10 transition-all">
                    <div className="w-9 h-9 rounded-lg overflow-hidden shrink-0 bg-dark-800 border border-white/5">
                      <img src={item.image||'/images/placeholder.jpg'} alt="" className="w-full h-full object-cover"
                        onError={e=>{e.target.style.display='none';}}/>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-medium text-slate-200 truncate">{item.name}</p>
                      {item.variantLabel && <p className="text-[10px] text-slate-500 truncate">{item.variantLabel}</p>}
                      <p className="text-[11px] text-slate-500">₹{(Number(item.price)||0).toFixed(0)}</p>
                    </div>
                    <div className="flex items-center gap-1 bg-dark-950/80 px-1.5 py-0.5 rounded-lg border border-white/6">
                      <button onClick={() => removeFromCart(item._id, item.variantLabel)} className="w-5 h-5 flex items-center justify-center text-slate-500 hover:text-rose-400 transition-colors">
                        <Minus size={11}/>
                      </button>
                      <span className="text-xs font-semibold text-primary-400 min-w-[14px] text-center">{item.quantity}</span>
                      <button onClick={() => addToCart(item)} className="w-5 h-5 flex items-center justify-center text-slate-500 hover:text-primary-400 transition-colors">
                        <Plus size={11}/>
                      </button>
                    </div>
                    <span className="text-xs font-semibold text-slate-200 min-w-[36px] text-right">₹{(Number(item.price)*item.quantity).toFixed(0)}</span>
                  </div>
                ))
              )}
            </div>

            {/* Bill + payment */}
            <div className="px-4 pb-4 pt-3 border-t border-white/6 flex flex-col gap-3">

              {cart.length > 0 && (
                <div className="bg-dark-900/60 rounded-xl p-3 border border-white/6 flex flex-col gap-1.5 text-sm">
                  <div className="flex justify-between text-xs text-slate-500"><span>Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>
                  <div className="flex justify-between text-xs text-slate-500"><span>GST ({taxRate}%)</span><span>₹{tax.toFixed(2)}</span></div>
                  <div className="border-t border-white/6 mt-1 pt-2 flex justify-between items-center">
                    <span className="font-semibold text-slate-300">Total</span>
                    <span className="text-xl font-bold text-primary-400">₹{totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              )}

              {/* Payment methods from settings */}
              {enabledMethods.length > 0 && (
                <div className="flex flex-col gap-2">
                  <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Payment</p>
                  <div className="grid gap-2" style={{gridTemplateColumns:`repeat(${Math.min(enabledMethods.length,3)},1fr)`}}>
                    {enabledMethods.map(method => {
                      const Icon = PAYMENT_ICONS[method.id] || CreditCard;
                      const active = payMethod === method.id;
                      return (
                        <button key={method.id} onClick={() => setPayMethod(method.id)}
                          className={`relative flex flex-col items-center gap-1 py-2.5 px-2 rounded-xl text-[11px] font-medium transition-all duration-150
                            ${active
                              ? method.id==='cash' ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/35'
                              : method.id==='upi' ? 'bg-accent-500/20 text-accent-300 border border-accent-500/35'
                              : 'bg-primary-600/20 text-primary-300 border border-primary-500/35'
                              : 'bg-dark-900/60 text-slate-500 border border-white/7 hover:text-slate-200 hover:border-white/14'}`}>
                          <Icon size={16} className={active ? '' : 'text-slate-500'}/>
                          {PAYMENT_LABELS[method.id] || method.label}
                          {active && <CheckCircle2 size={10} className="absolute top-1.5 right-1.5"/>}
                        </button>
                      );
                    })}
                  </div>

                  {/* Digital sub-toggle */}
                  {payMethod === 'digital' && (
                    <div className="flex p-1 bg-dark-950/80 rounded-xl border border-white/5 animate-in slide-in-from-top-1 duration-150">
                      {['UPI','Card'].map(m => (
                        <button key={m} onClick={() => setPaySubMethod(m)}
                          className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-medium transition-all
                            ${paySubMethod===m ? 'bg-primary-600/70 text-white' : 'text-slate-500 hover:text-slate-200'}`}>
                          {m==='UPI'?<QrCode size={11}/>:<CreditCard size={11}/>} {m}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Card inputs */}
                  {payMethod === 'digital' && paySubMethod === 'Card' && (
                    <div className="flex flex-col gap-2 p-3 rounded-xl bg-dark-900/60 border border-white/7 animate-in slide-in-from-top-2 duration-150">
                      <input placeholder="Name on Card" value={cardData.name} onChange={e=>setCardData({...cardData,name:e.target.value})}
                        className={inputCls} />
                      <div className="relative">
                        <CreditCard size={13} className="absolute left-3 top-3 text-slate-500"/>
                        <input placeholder="XXXX XXXX XXXX XXXX" value={cardData.number}
                          onChange={e=>setCardData({...cardData,number:e.target.value.replace(/\D/g,'').substr(0,16)})}
                          className={inputCls+' pl-9 font-mono tracking-widest'} />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input placeholder="MM/YY" value={cardData.expiry} onChange={e=>setCardData({...cardData,expiry:e.target.value})}
                          className={inputCls+' text-center font-mono'} />
                        <input type="password" placeholder="CVV" value={cardData.cvv}
                          onChange={e=>setCardData({...cardData,cvv:e.target.value.replace(/\D/g,'').substr(0,3)})}
                          className={inputCls+' text-center font-mono'} />
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-slate-600"><Shield size={10}/> 256-bit SSL</div>
                    </div>
                  )}
                </div>
              )}

              {/* Checkout button */}
              <button onClick={handleCheckout} disabled={!cart.length || isProcessing}
                className={`w-full py-3 rounded-xl font-semibold text-[13px] flex items-center justify-center gap-2 transition-all duration-200 relative overflow-hidden group/btn
                  ${cart.length ? 'bg-primary-600 hover:bg-primary-500 text-white shadow-md hover:shadow-lg active:scale-[0.98]' : 'bg-dark-900/60 text-slate-600 border border-white/6 cursor-not-allowed'}`}>
                {isProcessing
                  ? <><span className="w-4 h-4 border-2 border-white/25 border-t-white rounded-full animate-spin"/>Processing…</>
                  : <>Place Order · ₹{totalAmount.toFixed(0)} <ChevronRight size={16} className="group-hover/btn:translate-x-0.5 transition-transform"/></>
                }
                {cart.length > 0 && (
                  <div className="absolute inset-0 bg-white/8 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-500 skew-x-12 pointer-events-none" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Modals ── */}
      {showUpiModal && (
        <UPIModal
          amount={totalAmount.toFixed(2)}
          upiId={settings?.upiId}
          upiName={settings?.upiName}
          onConfirm={handleUpiConfirm}
          onCancel={() => setShowUpiModal(false)}
        />
      )}
      {successOrder && <SuccessScreen order={successOrder} onDismiss={handleSuccessDismiss} />}
      {variantProduct && (
        <VariantModal product={variantProduct} onAdd={addVariantToCart} onClose={() => setVariantProduct(null)} />
      )}
    </div>
  );
};

export default POS;
