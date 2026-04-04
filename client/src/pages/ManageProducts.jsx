import { useState, useEffect } from 'react';
import axios from 'axios';
import { PackageOpen, Clock, Tag, RefreshCcw, Save, Search, Sparkles, Plus, Trash2 } from 'lucide-react';

const ManageProducts = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editTime, setEditTime] = useState(15);
  
  const [newProd, setNewProd] = useState({ name: '', category: 'Main Course', price: 10, estimatedPrepTime: 15, image: '' });

  const fetchProducts = () => {
    axios.get('http://localhost:5000/api/products')
      .then(res => setProducts(res.data))
      .catch(console.error);
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/products', newProd);
      setNewProd({ name: '', category: 'Main Course', price: 10, estimatedPrepTime: 15, image: '' });
      fetchProducts();
    } catch (error) {
      console.error(error);
    }
  };

  const handleSaveEdit = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/products/${id}`, { estimatedPrepTime: editTime });
      setEditingId(null);
      fetchProducts();
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this item?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/products/${id}`);
      fetchProducts();
    } catch (error) {
      console.error(error);
    }
  };

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="h-full flex flex-col">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
           <h2 className="text-2xl font-bold tracking-wider text-slate-100 flex items-center gap-2"><PackageOpen/> Manage Products</h2>
           <p className="text-slate-400 text-sm mt-1">Add items from web and change estimated preparation time.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-140px)]">
        {/* Add Product Form */}
        <div className="glass-panel p-6 lg:col-span-1 h-fit">
           <h3 className="text-lg font-bold text-slate-200 mb-4 border-b border-slate-700/50 pb-2">Add New Product</h3>
           <form onSubmit={handleAdd} className="flex flex-col gap-4">
             <div className="flex flex-col gap-1">
               <label className="text-xs text-slate-400 uppercase font-semibold">Product Name</label>
               <input required value={newProd.name} onChange={e=>setNewProd({...newProd, name: e.target.value})} className="bg-dark-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100" placeholder="e.g. Classic Burger"/>
             </div>
             <div className="grid grid-cols-2 gap-4">
               <div className="flex flex-col gap-1">
                 <label className="text-xs text-slate-400 uppercase font-semibold">Category</label>
                 <select value={newProd.category} onChange={e=>setNewProd({...newProd, category: e.target.value})} className="bg-dark-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100">
                   <option>Beverages</option>
                   <option>Main Course</option>
                   <option>Snacks</option>
                 </select>
               </div>
               <div className="flex flex-col gap-1">
                 <label className="text-xs text-slate-400 uppercase font-semibold">Price ($)</label>
                 <input type="number" required value={newProd.price} onChange={e=>setNewProd({...newProd, price: e.target.value})} className="bg-dark-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100" />
               </div>
             </div>
             <div className="flex flex-col gap-1">
               <label className="text-xs text-slate-400 uppercase font-semibold">Image URL (Optional)</label>
               <input value={newProd.image} onChange={e=>setNewProd({...newProd, image: e.target.value})} className="bg-dark-900 border border-slate-700/50 rounded-lg px-3 py-2 text-slate-100 focus:border-primary-500" placeholder="https://image-url.jpg" />
             </div>
             <div className="flex flex-col gap-1">
               <label className="text-xs text-slate-400 uppercase font-semibold">Est. Prep Time (mins)</label>
               <input type="number" required value={newProd.estimatedPrepTime} onChange={e=>setNewProd({...newProd, estimatedPrepTime: e.target.value})} className="bg-dark-900 border border-slate-700/50 rounded-lg px-3 py-2 text-slate-100 focus:border-primary-500" />
             </div>
             <button type="submit" className="btn-primary mt-2 flex items-center justify-center gap-2"><Plus size={16}/> Create Product</button>
           </form>
        </div>

        {/* Product List */}
        <div className="glass-panel p-6 lg:col-span-2 overflow-y-auto hidden-scrollbar">
           <div className="flex justify-between items-center mb-4 sticky top-0 bg-dark-800/90 backdrop-blur-sm z-10 pb-2 border-b border-slate-700/50">
              <h3 className="text-lg font-bold text-slate-200">Catalog ({products.length})</h3>
              <div className="relative w-64">
                <Search size={16} className="absolute left-3 top-2.5 text-slate-500"/>
                <input 
                  type="text" 
                  value={search} 
                  onChange={e=>setSearch(e.target.value)} 
                  placeholder="Search products..." 
                  className="bg-dark-900 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-100 w-full"
                />
              </div>
           </div>
           
           <div className="flex flex-col gap-3">
              {filtered.map(p => (
                <div key={p._id} className="bg-dark-900 border border-slate-700/50 rounded-xl p-4 flex justify-between items-center hover:border-slate-600 transition-colors">
                   <div className="flex flex-col">
                      <span className="font-bold text-slate-200">{p.name}</span>
                      <div className="flex items-center gap-3 text-xs font-semibold text-slate-500 mt-1">
                         <span className="flex items-center gap-1 bg-dark-800 px-2 py-0.5 rounded text-slate-400"><Tag size={12}/> {p.category}</span>
                         <span className="text-emerald-400">${p.price}</span>
                      </div>
                   </div>
                   <div className="flex items-center gap-4">
                      <div className="flex flex-col items-end">
                         <span className="text-xs text-slate-500 uppercase font-semibold mb-1 flex items-center gap-1"><Clock size={12}/> Prep Time</span>
                          {editingId === p._id ? (
                           <div className="flex items-center gap-2">
                             <input type="number" value={editTime} onChange={e=>setEditTime(e.target.value)} className="w-16 bg-dark-800 border border-primary-500 rounded px-2 py-1 text-sm text-slate-100 text-center" />
                             <button onClick={() => handleSaveEdit(p._id)} className="text-primary-500 hover:text-primary-400"><Save size={16}/></button>
                           </div>
                         ) : (
                           <div className="flex items-center gap-3">
                             <div className="flex items-center gap-2 cursor-pointer group" onClick={() => { setEditingId(p._id); setEditTime(p.estimatedPrepTime || 15); }}>
                               <span className="text-sm font-bold text-slate-300 group-hover:text-primary-500 transition-colors">{p.estimatedPrepTime || 15} mins</span>
                             </div>
                             <button onClick={() => handleDelete(p._id)} className="text-slate-500 hover:text-red-500 transition-colors" title="Delete Product">
                               <Trash2 size={16}/>
                             </button>
                           </div>
                         )}
                      </div>
                   </div>
                </div>
              ))}
              {filtered.length === 0 && (
                <div className="text-center py-10 text-slate-500 text-sm">No products found. Add some or use Auto-Seed.</div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
};

export default ManageProducts;
