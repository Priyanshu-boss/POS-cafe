import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { QrCode, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

const FloorPlan = () => {
  const [tables, setTables] = useState([]);
  const [qrModal, setQrModal] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('http://localhost:5000/api/tables')
      .then(res => setTables(res.data))
      .catch(console.error);
  }, []);

  return (
    <div className="h-full flex flex-col relative">
      <div className="flex justify-between items-center mb-6">
        <div>
           <h2 className="text-2xl font-bold tracking-wider text-gray-100">Floor Layout</h2>
           <p className="text-gray-400 text-sm mt-1">Select a table to open a POS Terminal session.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {tables.map(table => (
          <div key={table._id} className="relative group">
            <button 
               onClick={() => navigate(`/pos?table=${table._id}`)}
               className="w-full h-32 rounded bg-gray-800 border border-gray-700 flex flex-col items-center justify-center hover:bg-gray-700 hover:border-primary-500 hover:shadow-lg transition-all scale-100 hover:scale-105"
            >
               <span className="text-4xl font-black text-gray-400 group-hover:text-primary-500 drop-shadow-sm transition-colors">{table.tableNumber}</span>
               <div className="mt-4 flex gap-1">
                   <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span>
                   <span className="w-2 h-2 rounded-full bg-gray-600"></span>
               </div>
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); setQrModal(table); }}
              className="absolute top-2 right-2 p-1.5 bg-gray-900 border border-gray-700 rounded text-gray-400 hover:text-primary-500 hover:border-primary-500 transition-colors opacity-0 group-hover:opacity-100 z-10"
              title="Customer QR Menu"
            >
              <QrCode size={16} />
            </button>
          </div>
        ))}
      </div>

      {qrModal && (
        <div className="absolute inset-0 bg-gray-950/80 backdrop-blur-sm z-50 flex items-center justify-center animate-in fade-in">
          <div className="bg-gray-900 border border-gray-700 p-8 rounded shadow-2xl flex flex-col items-center gap-4 relative animate-in zoom-in-95">
            <button 
              onClick={() => setQrModal(null)}
              className="absolute top-3 right-3 text-gray-500 hover:text-white"
            >
              <X size={20} />
            </button>
            <h3 className="text-xl font-bold tracking-wider text-gray-200">Table {qrModal.tableNumber}</h3>
            <div className="bg-white p-4 rounded-xl shadow-inner">
               <QRCodeSVG value={`http://localhost:5173/menu?table=${qrModal._id}`} size={200} />
            </div>
            <p className="text-sm font-medium text-primary-500 uppercase tracking-widest mt-2">Scan to Order</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default FloorPlan;
