import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { QrCode, X, Plus, Users, CalendarDays, CheckCircle2, Trash2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { API_BASE_URL } from '../config';

const FloorPlan = () => {
  const [tables, setTables] = useState([]);
  const [activeOrders, setActiveOrders] = useState([]);
  const [qrModal, setQrModal] = useState(null);
  const [addTableModal, setAddTableModal] = useState(false);
  
  // New Table Form State
  const [newTableNo, setNewTableNo] = useState('');
  const [newSeats, setNewSeats] = useState(4);
  const [newFloor, setNewFloor] = useState('Ground Floor');
  const [currentFloorFilter, setCurrentFloorFilter] = useState('All');

  const navigate = useNavigate();

  const fetchTablesAndOrders = async () => {
    try {
      const [tRes, oRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/tables`),
        axios.get(`${API_BASE_URL}/api/orders`)
      ]);
      
      setTables(Array.isArray(tRes.data) ? tRes.data : []);
      
      const orders = Array.isArray(oRes.data) ? oRes.data : [];
      setActiveOrders(orders.filter(o => 
        o && o.kitchenStatus !== 'Served' && 
        o.kitchenStatus !== 'Delivered' && 
        o.kitchenStatus !== 'Ready'
      ));
    } catch (err) {
      console.error("FloorPlan sync error:", err);
    }
  };

  useEffect(() => {
    fetchTablesAndOrders();
    const interval = setInterval(fetchTablesAndOrders, 4000); // 4s for stability
    return () => clearInterval(interval);
  }, []);

  const handleAddTable = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/api/tables`, {
        tableNumber: newTableNo,
        seats: Number(newSeats) || 2,
        floor: newFloor || 'Ground Floor'
      });
      setAddTableModal(false);
      setNewTableNo('');
      fetchTablesAndOrders();
    } catch (error) {
      console.error(error);
    }
  };

  const toggleReservation = async (tableId, currentStatus) => {
    try {
      await axios.put(`${API_BASE_URL}/api/tables/${tableId}`, {
         isReserved: !currentStatus
      });
      fetchTablesAndOrders();
    } catch (error) {
       console.error(error);
    }
  };

  const handleDeleteTable = async (tableId) => {
    if (!window.confirm('Are you sure you want to permanently delete this table?')) return;
    try {
      await axios.delete(`${API_BASE_URL}/api/tables/${tableId}`);
      fetchTablesAndOrders();
    } catch (error) {
       console.error(error);
    }
  };

  const uniqueFloors = ['All', ...new Set((Array.isArray(tables) ? tables : []).map(t => t?.floor || 'Ground Floor'))];
  const displayedTables = (Array.isArray(tables) ? tables : []).filter(t => 
    currentFloorFilter === 'All' || (t?.floor || 'Ground Floor') === currentFloorFilter
  );

  return (
    <div className="h-full flex flex-col relative pr-2 pb-6 overflow-x-hidden">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
           <h2 className="text-3xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-accent-400 drop-shadow-sm">Floor Architecture</h2>
           <p className="text-indigo-300 text-sm mt-1 font-medium italic">Command center for spatial token allocation.</p>
        </div>
        <div className="flex flex-wrap gap-2 bg-dark-900/60 p-1.5 rounded-2xl border border-indigo-500/10 shadow-inner max-w-full">
          {uniqueFloors.map(floor => (
             <button
               key={floor}
               onClick={() => setCurrentFloorFilter(floor)}
               className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${currentFloorFilter === floor ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-lg' : 'text-indigo-400 hover:text-indigo-200 hover:bg-white/5'}`}
             >
               {floor}
             </button>
          ))}
          <button 
             onClick={() => setAddTableModal(true)}
             className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest bg-dark-800 border border-indigo-500/20 text-primary-400 hover:bg-primary-500/10 hover:border-primary-500/50 transition-all flex items-center gap-2 shadow-sm"
          >
             <Plus size={14} /> Add Station
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
        {displayedTables.map(table => {
          if (!table) return null;
          const isOccupied = activeOrders.some(o => (o.table?._id || o.table) === table._id);
          
          let statusText = 'Available';
          let statusColor = 'text-emerald-500';
          let borderClass = 'bg-dark-900/40 border-indigo-500/10 hover:border-primary-500/40 hover:bg-dark-800/80 shadow-sm';
          let numberColor = 'text-indigo-300 group-hover:text-primary-300';

          if (isOccupied) {
            statusText = 'Active Prep';
            statusColor = 'text-amber-500';
            borderClass = 'bg-amber-500/10 border-amber-500/40 hover:border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.1)]';
            numberColor = 'text-amber-400 group-hover:text-amber-100';
          } else if (table.isReserved) {
            statusText = 'Reserved';
            statusColor = 'text-accent-400';
            borderClass = 'bg-accent-500/10 border-accent-500/40 hover:border-accent-400 shadow-[0_0_20px_rgba(168,85,247,0.1)]';
            numberColor = 'text-accent-300 group-hover:text-accent-100';
          }

          return (
          <div key={table._id} className="relative group animate-in zoom-in duration-300">
            <div 
               onClick={() => navigate(`/pos?table=${table._id}`)}
               className={`w-full h-40 rounded-3xl border flex flex-col items-center justify-center cursor-pointer transition-all duration-500 backdrop-blur-xl ${borderClass} relative overflow-hidden`}
            >
               {/* Decorative Gradient Glows */}
               <div className="absolute top-0 right-0 w-16 h-16 bg-white/5 blur-2xl rounded-full pointer-events-none"></div>
               <div className="absolute bottom-0 left-0 w-16 h-16 bg-primary-500/5 blur-2xl rounded-full pointer-events-none"></div>

               {isOccupied && (
                 <div className="absolute top-0 w-full bg-amber-500/20 text-amber-300 text-[9px] uppercase font-black tracking-[0.2em] text-center py-1.5 border-b border-amber-500/30">
                    Active Session
                 </div>
               )}
               {table.isReserved && !isOccupied && (
                 <div className="absolute top-0 w-full bg-accent-500/20 text-accent-300 text-[9px] uppercase font-black tracking-[0.2em] text-center py-1.5 border-b border-accent-500/30">
                    Allocated
                 </div>
               )}
               
               <div className="flex flex-col items-center mt-2 group-hover:-translate-y-1 transition-transform">
                 <span className={`text-4xl font-black tracking-tighter transition-colors drop-shadow-md ${numberColor}`}>
                   {table.tableNumber || '??'}
                 </span>
                 <span className="text-[10px] text-indigo-500 font-bold uppercase tracking-widest mt-1 opacity-60">Terminal</span>
               </div>
               
               <div className="mt-auto mb-4 flex items-center gap-4 text-[10px] font-black text-indigo-400 uppercase tracking-widest">
                   <span className="flex items-center gap-1.5 bg-dark-950/80 px-2 py-1 rounded-lg border border-white/5 shadow-inner">
                      <Users size={12} className="text-primary-500"/> {table.seats || 2}
                   </span>
                   <span className={`flex items-center gap-1.5 ${statusColor} drop-shadow-[0_0_5px_rgba(0,0,0,0.5)]`}>
                      <div className={`w-1.5 h-1.5 rounded-full bg-current ${isOccupied ? 'animate-pulse' : ''}`}></div>
                      {statusText}
                   </span>
               </div>
            </div>
            
            {/* Quick Actions overlay */}
            <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0 z-20">
              <button 
                onClick={(e) => { e.stopPropagation(); setQrModal(table); }}
                className="p-2 bg-dark-950 border border-indigo-500/20 rounded-xl text-indigo-400 hover:text-primary-400 hover:border-primary-500 transition-all shadow-2xl hover:scale-110"
                title="Customer QR Menu"
              >
                <QrCode size={14} />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); toggleReservation(table._id, table.isReserved); }}
                className={`p-2 bg-dark-950 border rounded-xl transition-all shadow-2xl hover:scale-110 ${table.isReserved ? 'border-accent-500 text-accent-400' : 'border-indigo-500/20 text-indigo-400 hover:text-accent-400'}`}
                title="Toggle Reservation"
              >
                <CalendarDays size={14} />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); handleDeleteTable(table._id); }}
                className="p-2 bg-dark-950 border border-indigo-500/20 rounded-xl text-indigo-400 hover:text-rose-400 hover:border-rose-500 transition-all shadow-2xl hover:scale-110"
                title="Purge Terminal"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
          );
        })}
      </div>

      {addTableModal && (
        <div className="fixed inset-0 bg-dark-950/80 backdrop-blur-md z-[100] flex items-center justify-center animate-in fade-in transition-all">
          <div className="glass-panel p-10 flex flex-col w-full max-w-md relative animate-in zoom-in-95 duration-300 border-indigo-500/30 bg-dark-900/60 shadow-[0_0_100px_rgba(20,184,166,0.1)]">
            <button onClick={() => setAddTableModal(false)} className="absolute top-6 right-6 text-indigo-500 hover:text-white transition-colors"><X size={24} /></button>
            <h3 className="text-2xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-accent-400 uppercase mb-8">Deploy New Station</h3>
            
            <form onSubmit={handleAddTable} className="flex flex-col gap-6">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-indigo-400 font-black uppercase tracking-widest ml-1">Terminal Ref</label>
                <input required value={newTableNo} onChange={e=>setNewTableNo(e.target.value)} className="bg-dark-950 border border-indigo-500/10 rounded-xl px-4 py-3 text-indigo-100 focus:border-primary-500 focus:outline-none transition-all shadow-inner font-bold" placeholder="e.g. T-10"/>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-indigo-400 font-black uppercase tracking-widest ml-1">Seat Capacity</label>
                <input type="number" min="1" required value={newSeats} onChange={e=>setNewSeats(e.target.value)} className="bg-dark-950 border border-indigo-500/10 rounded-xl px-4 py-3 text-indigo-100 focus:border-primary-500 focus:outline-none transition-all shadow-inner font-bold" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-indigo-400 font-black uppercase tracking-widest ml-1">Spatial Assignment (Floor)</label>
                <input required value={newFloor} onChange={e=>setNewFloor(e.target.value)} className="bg-dark-950 border border-indigo-500/10 rounded-xl px-4 py-3 text-indigo-100 focus:border-primary-500 focus:outline-none transition-all shadow-inner font-bold" placeholder="Ground Floor, Rooftop..."/>
              </div>
              <button type="submit" className="mt-4 bg-gradient-to-r from-primary-500 to-accent-500 text-white font-black py-4 rounded-2xl uppercase tracking-[0.2em] shadow-lg shadow-primary-500/20 hover:shadow-primary-500/40 hover:-translate-y-1 transition-all">Submit Protocol</button>
            </form>
          </div>
        </div>
      )}

      {qrModal && (
        <div className="fixed inset-0 bg-dark-950/90 backdrop-blur-xl z-[100] flex items-center justify-center animate-in fade-in transition-all">
          <div className="glass-panel p-10 flex flex-col items-center gap-6 relative animate-in zoom-in-95 duration-500 border-primary-500/30">
            <button onClick={() => setQrModal(null)} className="absolute top-6 right-6 text-indigo-500 hover:text-white transition-colors"><X size={24} /></button>
            <div className="text-center">
               <h3 className="text-2xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-accent-400 uppercase">Station Access</h3>
               <p className="text-indigo-400 text-xs font-bold uppercase tracking-widest mt-1">Terminal {qrModal.tableNumber}</p>
            </div>
            
            <div className="p-6 bg-white rounded-[2rem] shadow-[0_0_50px_rgba(20,184,166,0.2)] scale-110 mb-4 transition-transform">
               <QRCodeSVG value={`http://localhost:5173/menu?table=${qrModal._id}`} size={200} level="H" includeMargin />
            </div>
            
            <div className="flex flex-col items-center gap-2">
               <span className="text-[10px] font-black text-primary-500 uppercase tracking-[0.3em] animate-pulse">Syncing Active Stream</span>
               <p className="text-xs font-medium text-indigo-500/50 max-w-[200px] text-center uppercase tracking-widest">Customer Direct-Access Logic Enabled</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FloorPlan;
