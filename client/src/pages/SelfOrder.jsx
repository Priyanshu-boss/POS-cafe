import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';
import {
  ShoppingCart, Plus, Minus, CheckCircle2, Clock, Utensils,
  X, ChevronRight, Smartphone, Shield
} from 'lucide-react';
import { API_BASE_URL } from '../config';

const CATS = ['All', 'Beverages', 'Snacks', 'Main Course', 'Dessert'];
const CAT_EMOJI = { All:'🍽️', Beverages:'☕', Snacks:'🍟', 'Main Course':'🍛', Dessert:'🍮' };

export default function SelfOrder() {
  const [searchParams]      = useSearchParams();
  const tableId             = searchParams.get('table');

  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState(null);
  const [tableInfo, setTableInfo] = useState(null);
  const [cart, setCart]         = useState([]);
  const [category, setCategory] = useState('All');
  const [step, setStep]         = useState('menu'); // menu | confirm | placed
  const [placedOrder, setPlacedOrder] = useState(null);
  const [placing, setPlacing]   = useState(false);
  const [showCart, setShowCart] = useState(false);

  useEffect(() => {
    Promise.all([
      axios.get(`${API_BASE_URL}/api/products`),
      axios.get(`${API_BASE_URL}/api/settings`).catch(() => ({ data: null })),
      tableId ? axios.get(`${API_BASE_URL}/api/tables`).catch(() => ({ data: [] })) : Promise.resolve({ data: [] }),
    ]).then(([pRes, sRes, tRes]) => {
      setProducts(Array.isArray(pRes.data) ? pRes.data : []);
      setSettings(sRes.data);
      const tables = Array.isArray(tRes.data) ? tRes.data : [];
      setTableInfo(tables.find(t => t._id === tableId) || null);
    }).catch(console.error);
  }, [tableId]);

  const add = (p) => setCart(prev => {
    const ex = prev.find(i => i._id === p._id);
    return ex ? prev.map(i => i._id === p._id ? { ...i, qty: i.qty + 1 } : i) : [...prev, { ...p, qty: 1 }];
  });
  const dec = (id) => setCart(prev => {
    const ex = prev.find(i => i._id === id);
    if (!ex) return prev;
    return ex.qty > 1 ? prev.map(i => i._id === id ? { ...i, qty: i.qty - 1 } : i) : prev.filter(i => i._id !== id);
  });

  const subtotal  = cart.reduce((s, i) => s + (Number(i.price) || 0) * i.qty, 0);
  const tax       = subtotal * 0.05;
  const total     = subtotal + tax;
  const itemCount = cart.reduce((s, i) => s + i.qty, 0);
  const estWait   = cart.reduce((s, i) => s + (i.estimatedPrepTime || 15) * i.qty, 0);

  const placeOrder = async () => {
    if (!cart.length || placing) return;
    setPlacing(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/api/orders`, {
        items: cart.map(i => ({ product: i._id, name: i.name, quantity: i.qty, price: i.price })),
        totalAmount: subtotal,
        paymentMethod: 'Unpaid',
        paymentStatus: 'Pending',
        table: tableId || null,
        kitchenStatus: 'To Cook',
      });
      setPlacedOrder(res.data);
      setStep('placed');
      setCart([]);
    } catch (e) { console.error(e); }
    finally { setPlacing(false); }
  };

  const filtered = products.filter(p =>
    p.active !== false && (category === 'All' || p.category === category)
  );

  const upiId   = settings?.upiId || '';
  const upiName = settings?.upiName || 'Odoo Cafe';
  const upiUrl  = upiId ? `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(upiName)}&am=${total.toFixed(2)}&cu=INR` : '';

  // ── ORDER PLACED SCREEN ─────────────────────────────────────────────────
  if (step === 'placed' && placedOrder) {
    return (
      <div className="min-h-screen bg-dark-950 flex flex-col items-center justify-center p-6 font-inter text-slate-100">
        <div className="w-full max-w-sm flex flex-col items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-emerald-500/15 flex items-center justify-center border border-emerald-500/25">
            <CheckCircle2 size={40} className="text-emerald-400" />
          </div>
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-100">Order Placed!</h2>
            <p className="text-slate-400 mt-1">Your food is on its way to the kitchen</p>
          </div>

          {/* Order details */}
          <div className="w-full glass-panel p-5 flex flex-col gap-3">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Order #</span>
              <span className="font-mono font-bold text-slate-100">{placedOrder.orderNumber}</span>
            </div>
            {tableInfo && (
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Table</span>
                <span className="font-bold text-primary-400">{tableInfo.tableNumber}</span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Amount</span>
              <span className="font-bold text-primary-400">₹{total.toFixed(2)}</span>
            </div>
            <div className="border-t border-white/8 pt-3 flex items-center gap-3 justify-center text-amber-300 bg-amber-500/8 rounded-xl p-3">
              <Clock size={18} className="shrink-0" />
              <div className="text-center">
                <p className="font-bold text-lg">~{Math.max(10, Math.min(estWait, 45))} min</p>
                <p className="text-xs text-amber-200/70">Estimated wait time</p>
              </div>
            </div>
          </div>

          {/* UPI Payment (if configured) */}
          {upiId && (
            <div className="w-full glass-panel p-5 flex flex-col items-center gap-4">
              <p className="text-sm font-semibold text-slate-200">Pay via UPI</p>
              <div className="p-3 bg-white rounded-2xl shadow-lg">
                <QRCodeSVG value={upiUrl} size={160} level="H" includeMargin={false} />
              </div>
              <div className="flex flex-col items-center gap-1">
                <p className="text-xs text-slate-400">{upiId}</p>
                <div className="flex items-center gap-2">
                  {['GPay', 'PhonePe', 'Paytm'].map(a => (
                    <span key={a} className="text-[10px] text-slate-500 bg-dark-800 px-2 py-0.5 rounded-md border border-white/6">{a}</span>
                  ))}
                </div>
                <div className="flex items-center gap-1 text-[10px] text-slate-600 mt-1">
                  <Shield size={10} /> Secured UPI payment
                </div>
              </div>
            </div>
          )}

          <p className="text-xs text-slate-600 text-center">
            Sit back and relax! We'll bring your order to Table {tableInfo?.tableNumber || ''}.
          </p>

          <button onClick={() => { setStep('menu'); setPlacedOrder(null); }}
            className="text-sm text-primary-400 hover:text-primary-300 underline underline-offset-2 transition-colors">
            + Order more items
          </button>
        </div>
      </div>
    );
  }

  // ── MENU SCREEN ─────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-dark-950 flex flex-col font-inter text-slate-100 pb-32">

      {/* Header */}
      <div className="sticky top-0 z-30 bg-dark-900/90 backdrop-blur-xl border-b border-white/6 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-primary-600/80 flex items-center justify-center">
            <Utensils size={15} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-sm text-slate-100">Odoo Cafe</p>
            {tableInfo && <p className="text-[11px] text-primary-400">Table {tableInfo.tableNumber}</p>}
          </div>
        </div>

        {/* Cart button */}
        <button onClick={() => setShowCart(true)} className="relative flex items-center gap-2 bg-primary-600/80 hover:bg-primary-500 px-3 py-2 rounded-xl text-sm font-medium transition-all">
          <ShoppingCart size={16} />
          {itemCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
              {itemCount}
            </span>
          )}
          {itemCount > 0 && <span>₹{total.toFixed(0)}</span>}
        </button>
      </div>

      {/* Category filter */}
      <div className="sticky top-[57px] z-20 bg-dark-950/95 backdrop-blur-lg border-b border-white/5 px-4 py-2 flex gap-2 overflow-x-auto">
        {CATS.map(c => (
          <button key={c} onClick={() => setCategory(c)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium whitespace-nowrap transition-all shrink-0
              ${category === c ? 'bg-primary-600/80 text-white' : 'text-slate-400 hover:text-slate-100 bg-dark-800/60 border border-white/6'}`}>
            {CAT_EMOJI[c]} {c}
          </button>
        ))}
      </div>

      {/* Product grid */}
      <div className="px-4 pt-4 grid grid-cols-2 gap-3">
        {filtered.map(p => {
          const inCart = cart.find(i => i._id === p._id);
          return (
            <div key={p._id} className="flex flex-col rounded-2xl overflow-hidden border border-white/8 bg-dark-800/60">
              {/* Image */}
              <div className="relative h-32 overflow-hidden">
                <img src={p.image || '/images/placeholder.jpg'} alt={p.name}
                  className="w-full h-full object-cover"
                  onError={e => { e.target.style.display = 'none'; }} />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-950/80 to-transparent" />
                {inCart && (
                  <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {inCart.qty}
                  </span>
                )}
              </div>

              {/* Info */}
              <div className="p-3 flex flex-col gap-2">
                <div>
                  <p className="text-[13px] font-semibold text-slate-100 leading-tight">{p.name}</p>
                  <p className="text-xs font-bold text-primary-400 mt-0.5">₹{(Number(p.price) || 0).toFixed(0)}</p>
                </div>

                {/* +/- or Add */}
                {inCart ? (
                  <div className="flex items-center justify-between bg-dark-900/80 rounded-lg border border-white/8 overflow-hidden">
                    <button onClick={() => dec(p._id)} className="px-3 py-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all">
                      <Minus size={14} />
                    </button>
                    <span className="text-sm font-bold text-primary-400">{inCart.qty}</span>
                    <button onClick={() => add(p)} className="px-3 py-2 text-slate-400 hover:text-primary-400 hover:bg-primary-500/10 transition-all">
                      <Plus size={14} />
                    </button>
                  </div>
                ) : (
                  <button onClick={() => add(p)}
                    className="w-full flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-semibold
                      bg-primary-600/20 text-primary-400 border border-primary-500/25 hover:bg-primary-600/40 transition-all">
                    <Plus size={13} /> Add
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Floating cart bar (if items in cart) */}
      {itemCount > 0 && !showCart && (
        <div className="fixed bottom-6 left-4 right-4 z-40">
          <button onClick={() => setShowCart(true)}
            className="w-full flex items-center justify-between px-5 py-4 rounded-2xl
              bg-primary-600 hover:bg-primary-500 text-white font-semibold shadow-2xl transition-all">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-white/20 text-sm font-bold flex items-center justify-center">{itemCount}</span>
              <span>View Cart</span>
            </div>
            <div className="flex items-center gap-1">
              <span>₹{total.toFixed(0)}</span>
              <ChevronRight size={18} />
            </div>
          </button>
        </div>
      )}

      {/* Cart drawer */}
      {showCart && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end">
          <div className="absolute inset-0 bg-dark-950/75 backdrop-blur-md" onClick={() => setShowCart(false)} />
          <div className="relative bg-dark-900 rounded-t-3xl border-t border-white/10 max-h-[85vh] flex flex-col shadow-2xl animate-in slide-in-from-bottom-4 duration-200">
            {/* Handle */}
            <div className="flex items-center justify-center pt-3 pb-2">
              <div className="w-10 h-1 rounded-full bg-white/15" />
            </div>

            <div className="flex items-center justify-between px-5 pb-4 border-b border-white/6">
              <h3 className="font-bold text-slate-100">Your Order</h3>
              <button onClick={() => setShowCart(false)} className="text-slate-400 hover:text-slate-100">
                <X size={20} />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-3">
              {cart.length === 0 ? (
                <p className="text-center text-slate-500 py-8 text-sm">Nothing in cart yet</p>
              ) : (
                cart.map(item => (
                  <div key={item._id} className="flex items-center gap-3 p-3 bg-dark-800/60 rounded-xl border border-white/6">
                    <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-dark-700">
                      <img src={item.image || '/images/placeholder.jpg'} alt="" className="w-full h-full object-cover"
                        onError={e => { e.target.style.display = 'none'; }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-200 truncate">{item.name}</p>
                      <p className="text-xs text-slate-500">₹{(Number(item.price) || 0).toFixed(0)}</p>
                    </div>
                    <div className="flex items-center gap-2 bg-dark-950/80 px-2 py-1 rounded-lg border border-white/6">
                      <button onClick={() => dec(item._id)} className="text-slate-400 hover:text-rose-400 transition-colors">
                        <Minus size={13} />
                      </button>
                      <span className="text-sm font-bold text-primary-400 w-4 text-center">{item.qty}</span>
                      <button onClick={() => add(item)} className="text-slate-400 hover:text-primary-400 transition-colors">
                        <Plus size={13} />
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-slate-200 min-w-[40px] text-right">
                      ₹{(Number(item.price) * item.qty).toFixed(0)}
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* Bill + confirm */}
            {cart.length > 0 && (
              <div className="px-5 pb-8 pt-4 border-t border-white/6 flex flex-col gap-4">
                {/* Bill */}
                <div className="flex flex-col gap-2 text-sm">
                  <div className="flex justify-between text-slate-400"><span>Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>
                  <div className="flex justify-between text-slate-400"><span>GST (5%)</span><span>₹{tax.toFixed(2)}</span></div>
                  <div className="flex justify-between font-bold text-slate-100 border-t border-white/6 pt-2">
                    <span>Total</span><span className="text-primary-400 text-lg">₹{total.toFixed(2)}</span>
                  </div>
                </div>

                {/* Wait estimate */}
                <div className="flex items-center gap-2 text-xs text-amber-300 bg-amber-500/8 rounded-xl p-3 border border-amber-500/15">
                  <Clock size={14} className="shrink-0" />
                  <span>Estimated wait: <b>~{Math.max(10, Math.min(estWait, 45))} min</b></span>
                </div>

                {/* UPI option if configured */}
                {upiId && (
                  <div className="flex items-center gap-2 text-xs text-slate-400 bg-dark-800/60 rounded-xl p-3 border border-white/6">
                    <Smartphone size={14} className="text-accent-400 shrink-0" />
                    <span>Pay via UPI after ordering — QR will appear on next screen</span>
                  </div>
                )}

                <button onClick={placeOrder} disabled={placing}
                  className="w-full py-4 rounded-2xl font-bold text-base bg-primary-600 hover:bg-primary-500 text-white transition-all shadow-lg active:scale-[0.98] disabled:opacity-60">
                  {placing ? 'Placing Order…' : `✓ Confirm Order · ₹${total.toFixed(0)}`}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
