import { useState, useEffect } from 'react';
import axios from 'axios';
import { PackageOpen, Clock, Tag, Save, Search, Plus, Trash2, Image as ImageIcon, Sparkles } from 'lucide-react';
import { API_BASE_URL } from '../config';

const ManageProducts = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editTime, setEditTime] = useState(15);
  
  const [newProd, setNewProd] = useState({ 
    name: '', 
    category: 'Main Course', 
    price: '', 
    estimatedPrepTime: 15, 
    image: '',
    description: '',
    options: ''
  });

  const fetchProducts = () => {
    axios.get(`${API_BASE_URL}/api/products`)
      .then(res => setProducts(Array.isArray(res.data) ? res.data : []))
      .catch(console.error);
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      // Auto-generate local image path if left blank
      let finalImageUrl = newProd.image;
      if (!finalImageUrl && newProd.name) {
        finalImageUrl = `/images/${newProd.name.toLowerCase().replace(/\s+/g, '_')}.jpg`;
      } else if (!finalImageUrl) {
        finalImageUrl = '/images/placeholder.jpg';
      }

      await axios.post(`${API_BASE_URL}/api/products`, {
         name: newProd.name || 'Untitled Item',
         category: newProd.category,
         price: Number(newProd.price) || 0,
         estimatedPrepTime: Number(newProd.estimatedPrepTime) || 15,
         image: finalImageUrl
      });
      setNewProd({ name: '', category: 'Main Course', price: '', estimatedPrepTime: 15, image: '', description: '', options: '' });
      fetchProducts();
    } catch (error) {
      console.error("Add Product Err:", error);
    }
  };

  const handleSaveEdit = async (id) => {
    try {
      await axios.put(`${API_BASE_URL}/api/products/${id}`, { estimatedPrepTime: Number(editTime) || 15 });
      setEditingId(null);
      fetchProducts();
    } catch (error) {
      console.error("Save Edit Err:", error);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this item?')) return;
    try {
      await axios.delete(`${API_BASE_URL}/api/products/${id}`);
      fetchProducts();
    } catch (error) {
      console.error("Delete Err:", error);
    }
  };

  const filtered = products.filter(p => (p.name || '').toLowerCase().includes((search || '').toLowerCase()));

  return (
    <div className="h-full flex flex-col overflow-auto pb-8 pr-2 hidden-scrollbar">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
           <h2 className="text-2xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-accent-400 flex items-center gap-2 drop-shadow-[0_0_15px_rgba(20,184,166,0.3)]"><PackageOpen className="text-primary-400"/> Product Management</h2>
           <p className="text-indigo-300 text-sm mt-1 font-medium italic">Configure system inventory tokens and prep timelines.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Add Product Form - Wireframe accurate */}
        <div className="glass-panel p-6 lg:col-span-1 h-fit relative overflow-hidden bg-dark-900/40 border-indigo-500/20">
           <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary-500 to-accent-500 animate-pulse"></div>
           <h3 className="text-lg font-bold text-indigo-100 mb-6 flex items-center gap-2 uppercase tracking-widest text-xs opacity-70"><Sparkles className="text-accent-400" size={14}/> Define New Product</h3>
           <form onSubmit={handleAdd} className="flex flex-col gap-5">
             <div className="flex flex-col gap-1.5">
               <label className="text-[10px] text-indigo-400 uppercase tracking-widest font-black">Item Name</label>
               <input required value={newProd.name} onChange={e=>setNewProd({...newProd, name: e.target.value})} className="bg-dark-950 border border-indigo-500/10 rounded-xl px-4 py-2.5 text-indigo-100 focus:border-primary-500 focus:outline-none transition-all shadow-inner text-sm font-semibold tracking-wide" placeholder="e.g. Classic Burger"/>
             </div>
             
             <div className="grid grid-cols-2 gap-4">
               <div className="flex flex-col gap-1.5">
                 <label className="text-[10px] text-indigo-400 uppercase tracking-widest font-black">Category</label>
                 <select value={newProd.category} onChange={e=>setNewProd({...newProd, category: e.target.value})} className="bg-dark-950 border border-indigo-500/10 rounded-xl px-4 py-2.5 text-indigo-100 focus:border-primary-500 focus:outline-none transition-all appearance-none cursor-pointer text-sm font-semibold">
                   <option>Beverages</option>
                   <option>Main Course</option>
                   <option>Snacks</option>
                   <option>Dessert</option>
                 </select>
               </div>
               <div className="flex flex-col gap-1.5">
                 <label className="text-[10px] text-indigo-400 uppercase tracking-widest font-black">Price (₹)</label>
                 <input type="number" required value={newProd.price} onChange={e=>setNewProd({...newProd, price: e.target.value})} className="bg-dark-950 border border-indigo-500/10 rounded-xl px-4 py-2.5 text-indigo-100 focus:border-primary-500 focus:outline-none transition-all shadow-inner text-sm font-semibold" placeholder="0.00" />
               </div>
             </div>
             
             <div className="flex flex-col gap-1.5">
               <label className="text-[10px] text-indigo-400 uppercase tracking-widest font-black">Description</label>
               <textarea rows="2" value={newProd.description} onChange={e=>setNewProd({...newProd, description: e.target.value})} className="bg-dark-950 border border-indigo-500/10 rounded-xl px-4 py-2.5 text-indigo-100 focus:border-primary-500 focus:outline-none transition-all shadow-inner resize-none text-sm font-semibold" placeholder="Brief details about the item..."></textarea>
             </div>
             
             <div className="grid grid-cols-2 gap-4">
               <div className="flex flex-col gap-1.5">
                 <label className="text-[10px] text-indigo-400 uppercase tracking-widest font-black">Prep Time (min)</label>
                 <input type="number" required value={newProd.estimatedPrepTime} onChange={e=>setNewProd({...newProd, estimatedPrepTime: e.target.value})} className="bg-dark-950 border border-indigo-500/10 rounded-xl px-4 py-2.5 text-indigo-100 focus:border-primary-500 focus:outline-none transition-all shadow-inner text-sm font-semibold" />
               </div>
               <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] text-indigo-300 uppercase tracking-widest font-black">Status Preview</label>
                  <div className="flex items-center gap-2 mt-2">
                     <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                     <span className="text-[10px] font-black text-emerald-400/70 uppercase tracking-widest">Active Station</span>
                  </div>
               </div>
             </div>

             <div className="flex flex-col gap-1.5">
               <label className="text-[10px] text-indigo-400 uppercase tracking-widest font-black">Custom Image URL</label>
               <div className="relative">
                 <ImageIcon className="absolute left-3 top-3 text-indigo-500/50" size={16} />
                 <input value={newProd.image} onChange={e=>setNewProd({...newProd, image: e.target.value})} className="bg-dark-950 border border-indigo-500/10 rounded-xl pl-10 pr-4 py-2.5 text-indigo-100 focus:border-primary-500 focus:outline-none transition-all w-full shadow-inner text-[11px] font-mono" placeholder="Leave blank for auto-matching..." />
               </div>
               <p className="text-[9px] text-indigo-500 font-bold ml-1 italic mt-1">* If blank, system auto-links to /images/{newProd.name ? newProd.name.toLowerCase().replace(/\s+/g, '_') : 'name'}.jpg</p>
             </div>

             <button type="submit" className="w-full bg-gradient-to-r from-primary-500 to-accent-500 text-white font-black py-4 rounded-xl uppercase tracking-[0.2em] text-xs shadow-[0_0_20px_rgba(20,184,166,0.3)] hover:shadow-[0_0_35px_rgba(20,184,166,0.5)] hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"><Plus size={16} strokeWidth={3}/> Commit to Ledger</button>
           </form>
        </div>

        {/* Product List */}
        <div className="glass-panel p-6 lg:col-span-2 flex flex-col bg-dark-900/40 border-indigo-500/10 h-fit">
           <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b border-indigo-500/10 pb-6 gap-4">
              <h3 className="text-lg font-black text-indigo-50 uppercase tracking-widest">System Catalog <span className="text-primary-500 bg-primary-500/5 px-2 py-0.5 rounded-lg text-xs align-middle ml-2 border border-primary-500/20">{products.length} Items</span></h3>
              <div className="relative w-full sm:w-64">
                <Search size={16} className="absolute left-3 top-2.5 text-indigo-400/50"/>
                <input 
                  type="text" 
                  value={search} 
                  onChange={e=>setSearch(e.target.value)} 
                  placeholder="Filter by attribute..." 
                  className="bg-dark-950 border border-indigo-500/10 rounded-full pl-10 pr-4 py-2 text-sm text-indigo-100 w-full focus:border-primary-500 focus:outline-none transition-all shadow-inner font-semibold"
                />
              </div>
           </div>
           
           <div className="overflow-hidden flex flex-col gap-3 min-h-[400px]">
              {filtered.map(p => (
                <div key={p._id} className="bg-dark-950/60 border border-indigo-500/10 backdrop-blur-md rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center hover:border-primary-500/40 hover:bg-dark-900/80 transition-all duration-300 group shadow-lg">
                   <div className="flex items-center gap-4 flex-1 w-full">
                      <div className="w-12 h-12 rounded-xl bg-dark-900 border border-indigo-500/20 overflow-hidden shrink-0 shadow-lg">
                         <img src={p.image || '/images/placeholder.jpg'} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" alt="" onError={e => e.target.src = '/images/placeholder.jpg'} />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-black text-indigo-50 tracking-wide uppercase text-sm group-hover:text-primary-400 transition-colors">{p.name || 'Untitled Item'}</span>
                        <div className="flex items-center gap-3 text-[10px] font-black text-indigo-400 mt-1 uppercase tracking-widest">
                           <span className="flex items-center gap-1"><Tag size={10} className="text-accent-400"/> {p.category}</span>
                           <span className="w-1 h-1 rounded-full bg-indigo-500/30"></span>
                           <span className="text-primary-400 font-black">₹{(Number(p.price) || 0).toFixed(2)}</span>
                        </div>
                      </div>
                   </div>
                   
                   <div className="flex items-center gap-6 mt-4 sm:mt-0 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 border-indigo-500/10 pt-4 sm:pt-0">
                      <div className="flex flex-col items-end">
                         <span className="text-[9px] text-indigo-500 uppercase tracking-[0.2em] font-black mb-1.5 flex items-center gap-1"><Clock size={10}/> Telemetry Status</span>
                          {editingId === p._id ? (
                           <div className="flex items-center gap-2">
                             <input type="number" value={editTime} onChange={e=>setEditTime(e.target.value)} className="w-16 bg-dark-900 border border-primary-500 rounded-lg px-2 py-1 text-xs text-indigo-100 text-center focus:outline-none shadow-inner" />
                             <button onClick={() => handleSaveEdit(p._id)} className="text-primary-400 hover:text-white bg-primary-500/20 hover:bg-primary-500 p-1.5 rounded-lg transition-all shadow-sm"><Save size={14}/></button>
                           </div>
                         ) : (
                           <div className="flex items-center gap-4">
                             <div className="flex items-center gap-2 cursor-pointer group/time bg-dark-900/80 border border-white/5 px-2.5 py-1 rounded-lg hover:border-primary-500/30 shadow-inner" onClick={() => { setEditingId(p._id); setEditTime(p.estimatedPrepTime || 15); }}>
                               <span className="text-[11px] font-black text-indigo-300 group-hover/time:text-primary-400 transition-colors uppercase tracking-widest">{p.estimatedPrepTime || 15}m PREP</span>
                             </div>
                             <div className="w-px h-6 bg-indigo-500/10 mx-0"></div>
                             <button onClick={() => handleDelete(p._id)} className="text-rose-400/50 hover:text-white hover:bg-rose-500 p-2 rounded-xl transition-all border border-transparent hover:border-rose-500 shadow-sm" title="Purge Record">
                               <Trash2 size={16}/>
                             </button>
                           </div>
                         )}
                      </div>
                   </div>
                </div>
              ))}
              {filtered.length === 0 && (
                <div className="text-center py-24 text-indigo-500/30 text-sm flex flex-col items-center gap-4 grayscale">
                   <PackageOpen size={64} className="opacity-10" />
                   <div className="flex flex-col gap-1">
                      <span className="font-black uppercase tracking-[0.4em] text-[10px]">Zero Items Registered</span>
                      <span className="font-bold text-[9px] opacity-40 uppercase tracking-widest">Awaiting manual item allocation</span>
                   </div>
                </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
};

export default ManageProducts;
