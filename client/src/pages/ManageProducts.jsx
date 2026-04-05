import { useState, useEffect } from 'react';
import axios from 'axios';
import { PackageOpen, Clock, Tag, Save, Search, Plus, Trash2, Image as ImageIcon, Layers, X, ChevronDown, ChevronUp } from 'lucide-react';
import { API_BASE_URL } from '../config';

const CATEGORIES = ['Beverages', 'Main Course', 'Snacks', 'Dessert'];
const UNITS = ['Unit', 'Plate', 'Cup', 'Glass', 'Bowl', 'Kg', 'Piece', 'Serving'];

const ManageProducts = () => {
  const [products, setProducts]     = useState([]);
  const [search, setSearch]         = useState('');
  const [editingId, setEditingId]   = useState(null);
  const [editTime, setEditTime]     = useState(15);
  const [expandedId, setExpandedId] = useState(null);

  // Form state
  const [newProd, setNewProd] = useState({
    name: '', category: 'Main Course', price: '', unit: 'Unit',
    tax: 5, estimatedPrepTime: 15, image: '', description: '',
    variants: [], // [{ attribute:'', values:[{label:'',extraPrice:0}] }]
  });
  const [newVariantAttr, setNewVariantAttr] = useState('');
  const [newVariantValues, setNewVariantValues] = useState([{ label: '', extraPrice: 0 }]);

  const fetchProducts = () => {
    axios.get(`${API_BASE_URL}/api/products`)
      .then(res => setProducts(Array.isArray(res.data) ? res.data : []))
      .catch(console.error);
  };
  useEffect(fetchProducts, []);

  const addVariantToForm = () => {
    if (!newVariantAttr.trim()) return;
    const validValues = newVariantValues.filter(v => v.label.trim());
    if (!validValues.length) return;
    setNewProd(p => ({ ...p, variants: [...p.variants, { attribute: newVariantAttr, values: validValues }] }));
    setNewVariantAttr('');
    setNewVariantValues([{ label: '', extraPrice: 0 }]);
  };

  const removeVariant = (idx) => setNewProd(p => ({ ...p, variants: p.variants.filter((_,i)=>i!==idx) }));

  const handleAdd = async (e) => {
    e.preventDefault();
    const img = newProd.image || (newProd.name ? `/images/${newProd.name.toLowerCase().replace(/\s+/g,'_')}.jpg` : '/images/placeholder.jpg');
    try {
      await axios.post(`${API_BASE_URL}/api/products`, {
        ...newProd, price: Number(newProd.price)||0,
        estimatedPrepTime: Number(newProd.estimatedPrepTime)||15,
        tax: Number(newProd.tax)||5,
        image: img,
      });
      setNewProd({ name:'', category:'Main Course', price:'', unit:'Unit', tax:5, estimatedPrepTime:15, image:'', description:'', variants:[] });
      setNewVariantAttr(''); setNewVariantValues([{label:'',extraPrice:0}]);
      fetchProducts();
    } catch (e) { console.error(e); }
  };

  const handleSaveEdit = async (id) => {
    try { await axios.put(`${API_BASE_URL}/api/products/${id}`, { estimatedPrepTime: Number(editTime)||15 }); setEditingId(null); fetchProducts(); }
    catch (e) { console.error(e); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this item?')) return;
    try { await axios.delete(`${API_BASE_URL}/api/products/${id}`); fetchProducts(); } catch (e) { console.error(e); }
  };

  const filtered = products.filter(p => (p.name||'').toLowerCase().includes(search.toLowerCase()));

  const inputCls = `w-full bg-dark-900/80 border border-white/8 rounded-xl px-4 py-2.5 text-slate-100 text-sm
    focus:outline-none focus:border-primary-500/50 focus:ring-2 focus:ring-primary-500/8 transition-all placeholder:text-slate-600`;

  return (
    <div className="h-full flex flex-col overflow-auto pb-6">
      <div className="mb-5">
        <h2 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
          <PackageOpen size={20} className="text-primary-400"/> Menu Management
        </h2>
        <p className="text-sm text-slate-400 mt-0.5">Add, edit, or remove menu items and variants</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* ── Add Product Form ── */}
        <div className="glass-panel p-5 lg:col-span-1 h-fit">
          <h3 className="text-sm font-semibold text-slate-200 mb-4 flex items-center gap-2">
            <Plus size={15} className="text-primary-400"/> Add New Item
          </h3>

          <form onSubmit={handleAdd} className="flex flex-col gap-3.5">
            {/* General Info */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-400 ml-1">Item Name *</label>
              <input required value={newProd.name} onChange={e=>setNewProd({...newProd,name:e.target.value})}
                placeholder="e.g. Butter Chicken" className={inputCls} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-slate-400 ml-1">Category *</label>
                <select value={newProd.category} onChange={e=>setNewProd({...newProd,category:e.target.value})} className={inputCls+' cursor-pointer'}>
                  {CATEGORIES.map(c=><option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-slate-400 ml-1">Unit</label>
                <select value={newProd.unit} onChange={e=>setNewProd({...newProd,unit:e.target.value})} className={inputCls+' cursor-pointer'}>
                  {UNITS.map(u=><option key={u}>{u}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-slate-400 ml-1">Price (₹) *</label>
                <input type="number" required value={newProd.price} onChange={e=>setNewProd({...newProd,price:e.target.value})}
                  placeholder="0" className={inputCls} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-slate-400 ml-1">Tax (%)</label>
                <input type="number" value={newProd.tax} onChange={e=>setNewProd({...newProd,tax:e.target.value})}
                  placeholder="5" className={inputCls} />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-400 ml-1">Description</label>
              <textarea rows={2} value={newProd.description} onChange={e=>setNewProd({...newProd,description:e.target.value})}
                placeholder="Brief description..." className={inputCls+' resize-none'} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-400 ml-1">Prep Time (min)</label>
              <input type="number" value={newProd.estimatedPrepTime} onChange={e=>setNewProd({...newProd,estimatedPrepTime:e.target.value})}
                className={inputCls} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-400 ml-1">Image URL</label>
              <div className="relative">
                <ImageIcon size={14} className="absolute left-3 top-3 text-slate-500"/>
                <input value={newProd.image} onChange={e=>setNewProd({...newProd,image:e.target.value})}
                  placeholder="Leave blank for auto" className={inputCls+' pl-9 font-mono text-xs'} />
              </div>
            </div>

            {/* ── Variants ── */}
            <div className="flex flex-col gap-2 pt-2 border-t border-white/6">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5"><Layers size={13} className="text-accent-400"/> Variants</label>
                <span className="text-[10px] text-slate-500">e.g. Size, Pack</span>
              </div>

              {/* Existing variants */}
              {newProd.variants.map((v, idx) => (
                <div key={idx} className="flex items-start gap-2 p-2.5 rounded-xl bg-dark-900/60 border border-white/6">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-accent-300">{v.attribute}</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {v.values.map((val, vi) => (
                        <span key={vi} className="text-[10px] bg-dark-800 border border-white/8 px-2 py-0.5 rounded-md text-slate-400">
                          {val.label}{val.extraPrice>0&&` +₹${val.extraPrice}`}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button type="button" onClick={()=>removeVariant(idx)} className="text-slate-600 hover:text-rose-400 transition-colors mt-0.5">
                    <X size={14}/>
                  </button>
                </div>
              ))}

              {/* Add variant form */}
              <div className="flex flex-col gap-2 p-3 bg-dark-900/40 rounded-xl border border-white/5">
                <input value={newVariantAttr} onChange={e=>setNewVariantAttr(e.target.value)}
                  placeholder="Attribute (e.g. Pack, Size)" className={inputCls+' text-xs'} />
                {newVariantValues.map((val, i) => (
                  <div key={i} className="flex gap-2">
                    <input value={val.label} onChange={e=>setNewVariantValues(nv=>nv.map((v,vi)=>vi===i?{...v,label:e.target.value}:v))}
                      placeholder="Value (e.g. 6 items)" className={inputCls+' flex-1 text-xs'} />
                    <input type="number" value={val.extraPrice} onChange={e=>setNewVariantValues(nv=>nv.map((v,vi)=>vi===i?{...v,extraPrice:Number(e.target.value)}:v))}
                      placeholder="+₹" className="w-16 bg-dark-900/80 border border-white/8 rounded-xl px-2 py-2.5 text-slate-100 text-xs text-center focus:outline-none focus:border-primary-500/50 transition-all" />
                    {newVariantValues.length > 1 && (
                      <button type="button" onClick={()=>setNewVariantValues(nv=>nv.filter((_,vi)=>vi!==i))}
                        className="text-slate-600 hover:text-rose-400 transition-colors"><X size={13}/></button>
                    )}
                  </div>
                ))}
                <div className="flex gap-2">
                  <button type="button" onClick={()=>setNewVariantValues(nv=>[...nv,{label:'',extraPrice:0}])}
                    className="text-[11px] text-slate-500 hover:text-primary-400 transition-colors flex items-center gap-1">
                    <Plus size={11}/> Add value
                  </button>
                  <button type="button" onClick={addVariantToForm}
                    className="ml-auto text-[11px] text-primary-400 hover:text-primary-300 transition-colors flex items-center gap-1">
                    <Plus size={11}/> Add attribute
                  </button>
                </div>
              </div>
            </div>

            <button type="submit" className="mt-1 w-full bg-primary-600 hover:bg-primary-500 text-white font-semibold py-2.5 rounded-xl text-sm transition-all shadow-sm flex items-center justify-center gap-2">
              <Plus size={16}/> Add Item
            </button>
          </form>
        </div>

        {/* ── Product List ── */}
        <div className="glass-panel p-5 lg:col-span-2 flex flex-col h-fit">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
            <h3 className="text-sm font-semibold text-slate-200">
              All Items <span className="ml-2 text-xs font-medium text-primary-400 bg-primary-500/10 px-2 py-0.5 rounded-lg border border-primary-500/20">{products.length}</span>
            </h3>
            <div className="relative w-full sm:w-56">
              <Search size={14} className="absolute left-3 top-2.5 text-slate-500"/>
              <input type="text" value={search} onChange={e=>setSearch(e.target.value)}
                placeholder="Search..." className={inputCls+' pl-9'} />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {filtered.map(p => (
              <div key={p._id} className="bg-dark-900/60 border border-white/6 rounded-xl overflow-hidden hover:border-white/10 transition-all">
                {/* Main row */}
                <div className="flex items-center gap-3 p-3">
                  <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 bg-dark-800 border border-white/6">
                    <img src={p.image||'/images/placeholder.jpg'} alt="" className="w-full h-full object-cover"
                      onError={e=>{e.target.src='/images/placeholder.jpg';}}/>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-slate-100 truncate">{p.name}</p>
                      {p.variants?.length > 0 && (
                        <span className="text-[10px] text-accent-400 bg-accent-500/10 border border-accent-500/20 px-1.5 py-0.5 rounded-md flex items-center gap-1 shrink-0">
                          <Layers size={9}/>{p.variants.length}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500">
                      <span className="flex items-center gap-1"><Tag size={10} className="text-accent-400"/>{p.category}</span>
                      <span className="text-slate-600">·</span>
                      <span className="text-primary-400 font-semibold">₹{(Number(p.price)||0).toFixed(0)}</span>
                      <span className="text-slate-600">·</span>
                      <span>{p.unit||'Unit'}</span>
                      <span className="text-slate-600">·</span>
                      <span>GST {p.tax||5}%</span>
                    </div>
                    {p.description && <p className="text-[11px] text-slate-500 truncate mt-0.5">{p.description}</p>}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {editingId === p._id ? (
                      <div className="flex items-center gap-1.5">
                        <input type="number" value={editTime} onChange={e=>setEditTime(e.target.value)}
                          className="w-14 bg-dark-900 border border-primary-500/50 rounded-lg px-2 py-1 text-xs text-slate-100 text-center focus:outline-none"/>
                        <button onClick={()=>handleSaveEdit(p._id)} className="p-1.5 bg-primary-600/80 text-white rounded-lg transition-all"><Save size={13}/></button>
                      </div>
                    ) : (
                      <button onClick={()=>{setEditingId(p._id);setEditTime(p.estimatedPrepTime||15);}}
                        className="flex items-center gap-1 text-xs text-slate-500 hover:text-primary-400 bg-dark-800/60 px-2 py-1.5 rounded-lg border border-white/6 hover:border-primary-500/30 transition-all">
                        <Clock size={11}/>{p.estimatedPrepTime||15}m
                      </button>
                    )}
                    {p.variants?.length > 0 && (
                      <button onClick={()=>setExpandedId(expandedId===p._id?null:p._id)}
                        className="p-1.5 text-slate-500 hover:text-accent-400 rounded-lg transition-colors">
                        {expandedId===p._id ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
                      </button>
                    )}
                    <button onClick={()=>handleDelete(p._id)}
                      className="p-1.5 text-slate-600 hover:text-rose-400 transition-colors rounded-lg">
                      <Trash2 size={15}/>
                    </button>
                  </div>
                </div>

                {/* Variants expanded */}
                {expandedId === p._id && p.variants?.length > 0 && (
                  <div className="px-3 pb-3 pt-1 border-t border-white/5">
                    <p className="text-[11px] text-slate-500 mb-2 flex items-center gap-1"><Layers size={11}/> Product Variants</p>
                    <div className="flex flex-col gap-2">
                      {p.variants.map((v, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <span className="text-xs font-medium text-accent-300 w-20 shrink-0">{v.attribute}</span>
                          <div className="flex flex-wrap gap-1.5">
                            {v.values.map((val, vi) => (
                              <span key={vi} className="text-[11px] bg-dark-800 border border-white/8 px-2 py-0.5 rounded-lg text-slate-300">
                                {val.label}
                                {val.extraPrice > 0 && <span className="text-primary-400 ml-1">+₹{val.extraPrice}</span>}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {filtered.length === 0 && (
              <div className="text-center py-16 text-slate-500 flex flex-col items-center gap-3">
                <PackageOpen size={48} className="opacity-20"/>
                <p className="text-sm">No items found</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManageProducts;
