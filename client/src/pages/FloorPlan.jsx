import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { QrCode, X, Plus, Users, CalendarDays, CheckCircle2, Trash2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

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
        axios.get('http://localhost:5000/api/tables'),
        axios.get('http://localhost:5000/api/orders')
      ]);
      setTables(tRes.data);
      setActiveOrders(oRes.data.filter(o => o.kitchenStatus !== 'Served' && o.kitchenStatus !== 'Delivered' && o.kitchenStatus !== 'Ready'));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTablesAndOrders();
    const interval = setInterval(fetchTablesAndOrders, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleAddTable = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/tables', {
        tableNumber: newTableNo,
        seats: newSeats,
        floor: newFloor
      });
      setAddTableModal(false);
      setNewTableNo('');
      fetchTablesAndOrders();
    } catch (error) {
      console.error(error);
      alert('Error adding table');
    }
  };

  const toggleReservation = async (tableId, currentStatus) => {
    try {
      await axios.put(`http://localhost:5000/api/tables/${tableId}`, {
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
      await axios.delete(`http://localhost:5000/api/tables/${tableId}`);
      fetchTablesAndOrders();
    } catch (error) {
       console.error(error);
    }
  };

  const uniqueFloors = ['All', ...new Set(tables.map(t => t.floor || 'Ground Floor'))];
  const displayedTables = currentFloorFilter === 'All' ? tables : tables.filter(t => (t.floor || 'Ground Floor') === currentFloorFilter);

  return (
    <div className="h-full flex flex-col relative">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
           <h2 className="text-2xl font-bold tracking-wider text-slate-100">Floor Layout</h2>
           <p className="text-slate-400 text-sm mt-1">Select a table to open POS, or manage capacity.</p>
        </div>
        <div className="flex gap-2 bg-dark-800 p-1 rounded-xl">
          {uniqueFloors.map(floor => (
             <button
               key={floor}
               onClick={() => setCurrentFloorFilter(floor)}
               className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${currentFloorFilter === floor ? 'bg-primary-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
             >
               {floor}
             </button>
          ))}
          <button 
             onClick={() => setAddTableModal(true)}
             className="px-4 py-1.5 rounded-lg text-sm font-medium bg-dark-900 border border-slate-700 text-slate-200 hover:bg-slate-800 transition-all ml-2 flex items-center gap-1"
          >
             <Plus size={16} /> Add Table
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {displayedTables.map(table => {
          const isOccupied = activeOrders.some(o => o.table?._id === table._id || o.table === table._id);
          
          let statusText = 'Avail';
          let statusColor = 'text-emerald-500';
          let borderClass = 'bg-dark-800 border-slate-700 hover:bg-slate-800 hover:border-primary-500';
          let numberColor = 'text-slate-400 group-hover:text-primary-500';

          if (isOccupied) {
            statusText = 'Preparing';
            statusColor = 'text-amber-500 animate-pulse';
            borderClass = 'bg-amber-900/40 border-amber-500/50 hover:border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.2)]';
            numberColor = 'text-amber-400 group-hover:text-amber-300';
          } else if (table.isReserved) {
            statusText = 'Reserved';
            statusColor = 'text-indigo-400';
            borderClass = 'bg-indigo-900/40 border-indigo-500/50 hover:border-indigo-400';
            numberColor = 'text-indigo-400 group-hover:text-indigo-300';
          }

          return (
          <div key={table._id} className="relative group">
            <div 
               onClick={() => navigate(`/pos?table=${table._id}`)}
               className={`w-full h-36 rounded-2xl border flex flex-col items-center justify-center cursor-pointer transition-all scale-100 hover:scale-105 hover:shadow-lg ${borderClass}`}
            >
               {table.isReserved && !isOccupied && (
                 <div className="absolute top-0 w-full bg-indigo-500/20 text-indigo-300 text-[10px] uppercase font-bold text-center py-1 rounded-t-2xl border-b border-indigo-500/30">
                    Reserved
                 </div>
               )}
               {isOccupied && (
                 <div className="absolute top-0 w-full bg-amber-500/20 text-amber-300 text-[10px] uppercase font-bold text-center py-1 rounded-t-2xl border-b border-amber-500/30">
                    Order Packed / Prep
                 </div>
               )}
               
               <div className="flex flex-col items-center mt-2">
                 <span className={`text-4xl font-black drop-shadow-sm transition-colors ${numberColor}`}>{table.tableNumber}</span>
               </div>
               
               <div className="mt-auto mb-3 flex items-center gap-3 text-xs font-semibold text-slate-500">
                   <span className="flex items-center gap-1 bg-dark-900/50 px-2 py-0.5 rounded text-slate-400"><Users size={12}/> {table.seats || 2}</span>
                   <span className="flex items-center gap-1 capitalize"><CheckCircle2 size={12} className={statusColor}/> {statusText}</span>
               </div>
            </div>
            
            {/* Quick Actions overlay */}
            <div className="absolute top-2 right-2 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
              <button 
                onClick={(e) => { e.stopPropagation(); setQrModal(table); }}
                className="p-1.5 bg-dark-900 border border-slate-700 rounded-lg text-slate-400 hover:text-primary-500 hover:border-primary-500 transition-colors shadow-lg"
                title="Customer QR Menu"
              >
                <QrCode size={14} />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); toggleReservation(table._id, table.isReserved); }}
                className={`p-1.5 bg-dark-900 border rounded-lg transition-colors shadow-lg ${table.isReserved ? 'border-primary-500 text-primary-500' : 'border-slate-700 text-slate-400 hover:text-indigo-400'}`}
                title="Toggle Reservation"
              >
                <CalendarDays size={14} />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); handleDeleteTable(table._id); }}
                className="p-1.5 bg-dark-900 border border-slate-700 rounded-lg text-slate-400 hover:text-red-500 hover:border-red-500 transition-colors shadow-lg"
                title="Delete Table"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
          );
        })}
      </div>

      {addTableModal && (
        <div className="absolute inset-0 bg-dark-950/80 backdrop-blur-sm z-50 flex items-center justify-center animate-in fade-in">
          <div className="bg-dark-800 border border-slate-700 p-8 rounded-2xl shadow-2xl flex flex-col w-full max-w-sm relative animate-in zoom-in-95">
            <button onClick={() => setAddTableModal(false)} className="absolute top-4 right-4 text-slate-500 hover:text-slate-300"><X size={20} /></button>
            <h3 className="text-xl font-bold tracking-wider text-slate-100 mb-6">Create New Table</h3>
            
            <form onSubmit={handleAddTable} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs text-slate-400 font-semibold uppercase">Table Name/Number</label>
                <input required value={newTableNo} onChange={e=>setNewTableNo(e.target.value)} className="bg-dark-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:border-primary-500" placeholder="e.g. T-12"/>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-slate-400 font-semibold uppercase">Seats Capacity</label>
                <input type="number" min="1" required value={newSeats} onChange={e=>setNewSeats(e.target.value)} className="bg-dark-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:border-primary-500" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-slate-400 font-semibold uppercase">Floor assignment</label>
                <input required value={newFloor} onChange={e=>setNewFloor(e.target.value)} className="bg-dark-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:border-primary-500" placeholder="Ground Floor, Rooftop, etc."/>
              </div>
              <button type="submit" className="btn-primary mt-2">Save Table</button>
            </form>
          </div>
        </div>
      )}

      {qrModal && (
        <div className="absolute inset-0 bg-dark-950/80 backdrop-blur-sm z-50 flex items-center justify-center animate-in fade-in">
          <div className="bg-dark-900 border border-slate-700 p-8 rounded-2xl shadow-2xl flex flex-col items-center gap-4 relative animate-in zoom-in-95">
            <button onClick={() => setQrModal(null)} className="absolute top-3 right-3 text-slate-500 hover:text-white"><X size={20} /></button>
            <h3 className="text-xl font-bold tracking-wider text-slate-200">Table {qrModal.tableNumber}</h3>
            <div className="bg-white p-4 rounded-xl shadow-inner"><QRCodeSVG value={`http://localhost:5173/menu?table=${qrModal._id}`} size={200} /></div>
            <p className="text-sm font-medium text-primary-500 uppercase tracking-widest mt-2">Scan to Order</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default FloorPlan;
