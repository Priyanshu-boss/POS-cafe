import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import io from 'socket.io-client';
import { QrCode, X, Plus, Users, CalendarDays, Trash2, PackageCheck } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { API_BASE_URL } from '../config';

const FloorPlan = () => {
  const [tables, setTables]           = useState([]);
  const [allOrders, setAllOrders]     = useState([]);
  const [qrModal, setQrModal]         = useState(null);
  const [addTableModal, setAddTableModal] = useState(false);
  const [newTableNo, setNewTableNo]   = useState('');
  const [newSeats, setNewSeats]       = useState(4);
  const [newFloor, setNewFloor]       = useState('Ground Floor');
  const [floorFilter, setFloorFilter] = useState('All');
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      const [tRes, oRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/tables`),
        axios.get(`${API_BASE_URL}/api/orders`),
      ]);
      setTables(Array.isArray(tRes.data) ? tRes.data : []);
      setAllOrders(Array.isArray(oRes.data) ? oRes.data : []);
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    fetchData();
    // Socket for real-time updates from kitchen
    const s = io(API_BASE_URL);
    s.on('order_added',         () => fetchData());
    s.on('order_status_changed',() => fetchData());
    return () => s.disconnect();
  }, []);

  const handleAddTable = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/api/tables`, {
        tableNumber: newTableNo, seats: Number(newSeats) || 2, floor: newFloor || 'Ground Floor',
      });
      setAddTableModal(false); setNewTableNo(''); fetchData();
    } catch (e) { console.error(e); }
  };

  const toggleReservation = async (id, current) => {
    try { await axios.put(`${API_BASE_URL}/api/tables/${id}`, { isReserved: !current }); fetchData(); } catch (e) { console.error(e); }
  };

  const deleteTable = async (id) => {
    if (!window.confirm('Delete this table?')) return;
    try { await axios.delete(`${API_BASE_URL}/api/tables/${id}`); fetchData(); } catch (e) { console.error(e); }
  };

  // ── Per-table order status logic ─────────────────────────────────────────
  // "Active" = any order that is not Completed
  const getTableStatus = (tableId) => {
    const tableOrders = allOrders.filter(o =>
      (o.table?._id || o.table) === tableId && o.kitchenStatus !== 'Completed'
    );
    if (!tableOrders.length) return 'available';
    // If ANY order is Ready → show "Ready"
    if (tableOrders.some(o => o.kitchenStatus === 'Ready')) return 'ready';
    return 'occupied';
  };

  const STATUS_CONFIG = {
    occupied:  { label: 'Occupied',    dot: 'bg-amber-400 animate-pulse',  cardBg: 'bg-amber-500/8 border-amber-500/25',   numColor: 'text-amber-300',   bar: 'bg-amber-400/60' },
    ready:     { label: '📦 Order Ready', dot: 'bg-emerald-400',           cardBg: 'bg-emerald-500/10 border-emerald-400/40', numColor: 'text-emerald-300', bar: 'bg-emerald-400' },
    reserved:  { label: 'Reserved',    dot: 'bg-accent-400',               cardBg: 'bg-accent-500/8 border-accent-500/25',  numColor: 'text-accent-300',  bar: 'bg-accent-400/60' },
    available: { label: 'Available',   dot: 'bg-emerald-400',              cardBg: 'bg-dark-800/50 border-white/8',         numColor: 'text-slate-200',   bar: '' },
  };

  const floors   = ['All', ...new Set(tables.map(t => t?.floor || 'Ground Floor'))];
  const displayed = tables.filter(t => floorFilter === 'All' || (t?.floor || 'Ground Floor') === floorFilter);

  const inputClass = `w-full bg-dark-900/80 border border-white/8 rounded-xl px-4 py-2.5 text-slate-100 text-sm
    focus:outline-none focus:border-primary-500/60 focus:ring-2 focus:ring-primary-500/10 transition-all`;

  return (
    <div className="h-full flex flex-col pb-6 overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-100">Floor Plan</h2>
          <p className="text-sm text-slate-400 mt-0.5">Table layout and reservation management</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 bg-dark-900/60 backdrop-blur-sm p-1.5 rounded-xl border border-white/6">
          {floors.map(f => (
            <button key={f} onClick={() => setFloorFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all
                ${floorFilter === f ? 'bg-primary-600/80 text-white shadow-sm' : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'}`}>
              {f}
            </button>
          ))}
          <button onClick={() => setAddTableModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-primary-400 hover:text-white hover:bg-primary-500/15 border border-primary-500/20 transition-all">
            <Plus size={14}/> Add Table
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mb-4 text-xs text-slate-500">
        {[
          { dot: 'bg-emerald-400', label: 'Available' },
          { dot: 'bg-amber-400',   label: 'Occupied' },
          { dot: 'bg-emerald-400 ring-2 ring-emerald-400/30', label: 'Order Ready 📦' },
          { dot: 'bg-accent-400',  label: 'Reserved' },
        ].map(({ dot, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${dot}`}/>
            <span>{label}</span>
          </div>
        ))}
      </div>

      {/* Table Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {displayed.map(table => {
          if (!table) return null;
          const tStatus = getTableStatus(table._id);
          const cfg = tStatus !== 'available'
            ? STATUS_CONFIG[tStatus]
            : table.isReserved
            ? STATUS_CONFIG.reserved
            : STATUS_CONFIG.available;

          return (
            <div key={table._id} className="relative group">
              <div
                onClick={() => navigate(`/pos?table=${table._id}`)}
                className={`w-full h-36 rounded-2xl border flex flex-col items-center justify-center cursor-pointer
                  transition-all duration-200 backdrop-blur-sm hover:scale-[1.02] hover:shadow-lg ${cfg.cardBg}
                  relative overflow-hidden`}
              >
                {/* Top accent bar */}
                {cfg.bar && <div className={`absolute top-0 w-full h-[3px] ${cfg.bar}`}/>}

                {/* "Order Ready" icon pulse */}
                {tStatus === 'ready' && (
                  <div className="absolute top-2 right-2">
                    <PackageCheck size={18} className="text-emerald-400" />
                  </div>
                )}

                <span className={`text-3xl font-bold tracking-tight ${cfg.numColor}`}>
                  {table.tableNumber || '?'}
                </span>

                <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1"><Users size={11}/> {table.seats || 2}</span>
                  <span className="flex items-center gap-1.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`}/>
                    <span className={tStatus === 'ready' ? 'text-emerald-400 font-medium' : ''}>{cfg.label}</span>
                  </span>
                </div>

                {/* "Tap to order" hint when available */}
                {tStatus === 'available' && !table.isReserved && (
                  <p className="text-[10px] text-slate-600 mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    Tap to order
                  </p>
                )}
              </div>

              {/* Hover actions */}
              <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-all duration-150 translate-x-1 group-hover:translate-x-0 z-10">
                {[
                  { fn: (e) => { e.stopPropagation(); setQrModal(table); },                         icon: QrCode,        title: 'QR Code' },
                  { fn: (e) => { e.stopPropagation(); toggleReservation(table._id, table.isReserved); }, icon: CalendarDays, title: 'Toggle Reserve' },
                  { fn: (e) => { e.stopPropagation(); deleteTable(table._id); },                    icon: Trash2,        title: 'Delete', danger: true },
                ].map(({ fn, icon: Icon, title, danger }) => (
                  <button key={title} onClick={fn} title={title}
                    className={`p-1.5 bg-dark-950/90 border rounded-lg transition-all shadow-lg
                      ${danger ? 'border-white/8 text-slate-500 hover:text-rose-400 hover:border-rose-500/30' : 'border-white/8 text-slate-500 hover:text-primary-400 hover:border-primary-400/30'}`}>
                    <Icon size={13}/>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Table Modal */}
      {addTableModal && (
        <div className="fixed inset-0 bg-dark-950/75 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="glass-panel p-7 w-full max-w-sm border border-white/10 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-base font-semibold text-slate-100">Add New Table</h3>
              <button onClick={() => setAddTableModal(false)} className="text-slate-400 hover:text-slate-100"><X size={20}/></button>
            </div>
            <form onSubmit={handleAddTable} className="flex flex-col gap-4">
              {[
                { label:'Table Number', value:newTableNo, onChange:e=>setNewTableNo(e.target.value), placeholder:'e.g. T-10', type:'text', required:true },
                { label:'Seat Capacity', value:newSeats,  onChange:e=>setNewSeats(e.target.value),  placeholder:'4',          type:'number', required:true },
                { label:'Floor',         value:newFloor,  onChange:e=>setNewFloor(e.target.value),  placeholder:'Ground Floor',type:'text', required:true },
              ].map(({ label, ...props }) => (
                <div key={label} className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-slate-400 ml-1 uppercase tracking-wider">{label}</label>
                  <input {...props} className={inputClass}/>
                </div>
              ))}
              <button type="submit" className="mt-2 bg-primary-600 hover:bg-primary-500 text-white font-semibold py-2.5 rounded-xl transition-all text-sm">
                Add Table
              </button>
            </form>
          </div>
        </div>
      )}

      {/* QR Modal */}
      {qrModal && (
        <div className="fixed inset-0 bg-dark-950/80 backdrop-blur-lg z-[100] flex items-center justify-center p-4">
          <div className="glass-panel p-7 flex flex-col items-center gap-5 w-full max-w-xs border border-white/10 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between w-full">
              <div>
                <h3 className="text-base font-semibold text-slate-100">Table {qrModal.tableNumber}</h3>
                <p className="text-xs text-slate-400 mt-0.5">Customer menu QR code</p>
              </div>
              <button onClick={() => setQrModal(null)} className="text-slate-400 hover:text-slate-100"><X size={20}/></button>
            </div>
            <div className="p-5 bg-white rounded-2xl shadow-xl">
              <QRCodeSVG value={`${window.location.origin}/order?table=${qrModal._id}`} size={180} level="H" includeMargin />
            </div>
            <p className="text-xs text-slate-400 text-center">Scan to browse menu & order from Table {qrModal.tableNumber}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default FloorPlan;
