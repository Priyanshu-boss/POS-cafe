import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Store, Clock, DollarSign, Play, X, CheckCircle2, AlertCircle, History } from 'lucide-react';
import { API_BASE_URL } from '../config';

const SessionManager = () => {
  const [activeSession, setActiveSession] = useState(null);
  const [sessions, setSessions]           = useState([]);
  const [loading, setLoading]             = useState(true);
  const [openingAmt, setOpeningAmt]       = useState('0');
  const [closing, setClosing]             = useState(false);
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      const [activeRes, allRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/sessions/active`),
        axios.get(`${API_BASE_URL}/api/sessions`),
      ]);
      setActiveSession(activeRes.data);
      setSessions(allRes.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchData(); }, []);

  const openSession = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('pos_user') || '{}');
      await axios.post(`${API_BASE_URL}/api/sessions`, { userId: user.id, openingAmount: Number(openingAmt) || 0 });
      await fetchData();
      // Navigate to POS after small delay
      setTimeout(() => navigate('/pos'), 400);
    } catch (e) { console.error(e); }
  };

  const closeSession = async () => {
    if (!activeSession) return;
    setClosing(true);
    try {
      await axios.put(`${API_BASE_URL}/api/sessions/${activeSession._id}`, {});
      await fetchData();
    } catch (e) { console.error(e); }
    finally { setClosing(false); }
  };

  const fmt = (d) => d ? new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—';
  const dur = (s) => {
    if (!s.openedAt) return '—';
    const end = s.closedAt ? new Date(s.closedAt) : new Date();
    const mins = Math.floor((end - new Date(s.openedAt)) / 60000);
    return mins < 60 ? `${mins}m` : `${Math.floor(mins/60)}h ${mins%60}m`;
  };

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-400 text-sm">Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto pb-10">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
          <Store size={20} className="text-primary-400" /> POS Session
        </h2>
        <p className="text-sm text-slate-400 mt-0.5">Open or close your cashier session</p>
      </div>

      {/* Current session status */}
      <div className={`glass-panel p-6 mb-5 border ${activeSession ? 'border-emerald-500/25' : 'border-white/8'}`}>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className={`w-3 h-3 rounded-full ${activeSession ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
            <span className="font-semibold text-slate-100 text-sm">
              {activeSession ? 'Session Active' : 'No Active Session'}
            </span>
          </div>
          {activeSession && (
            <span className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-lg">
              Open
            </span>
          )}
        </div>

        {activeSession ? (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-dark-900/60 rounded-xl p-3 border border-white/6">
                <p className="text-xs text-slate-500 mb-1">Opened At</p>
                <p className="font-medium text-slate-200">{fmt(activeSession.openedAt)}</p>
              </div>
              <div className="bg-dark-900/60 rounded-xl p-3 border border-white/6">
                <p className="text-xs text-slate-500 mb-1">Duration</p>
                <p className="font-medium text-slate-200">{dur(activeSession)}</p>
              </div>
              <div className="bg-dark-900/60 rounded-xl p-3 border border-white/6">
                <p className="text-xs text-slate-500 mb-1">Opening Cash</p>
                <p className="font-medium text-slate-200">₹{(activeSession.openingAmount||0).toFixed(2)}</p>
              </div>
              <div className="bg-dark-900/60 rounded-xl p-3 border border-white/6">
                <p className="text-xs text-slate-500 mb-1">Session ID</p>
                <p className="font-mono text-xs text-slate-300">{activeSession._id?.slice(-8).toUpperCase()}</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => navigate('/pos')}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm
                  bg-primary-600 hover:bg-primary-500 text-white transition-all">
                <Play size={15} fill="currentColor" /> Open Register
              </button>
              <button onClick={closeSession} disabled={closing}
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm
                  bg-rose-500/15 text-rose-400 border border-rose-500/25 hover:bg-rose-500/25 transition-all">
                <X size={15} /> {closing ? 'Closing...' : 'Close Session'}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-2 p-3 bg-amber-500/5 rounded-xl border border-amber-500/15 text-xs text-slate-400 mb-1">
              <AlertCircle size={14} className="text-amber-400 shrink-0 mt-0.5" />
              <span>No session is currently open. Open a session to start taking orders at the POS terminal.</span>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-400 ml-1">Opening Cash (₹)</label>
              <div className="relative">
                <DollarSign size={15} className="absolute left-3 top-3 text-slate-500" />
                <input type="number" value={openingAmt} onChange={e => setOpeningAmt(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-dark-900/80 border border-white/8 rounded-xl pl-9 pr-4 py-2.5 text-slate-100 text-sm focus:outline-none focus:border-primary-500/50 transition-all" />
              </div>
            </div>

            <button onClick={openSession}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm
                bg-primary-600 hover:bg-primary-500 text-white transition-all shadow-md">
              <Play size={15} fill="currentColor" /> Open Session & Go to POS
            </button>
          </div>
        )}
      </div>

      {/* Session history */}
      {sessions.length > 0 && (
        <div className="glass-panel p-5">
          <h3 className="text-sm font-semibold text-slate-200 mb-4 flex items-center gap-2">
            <History size={15} className="text-slate-400" /> Recent Sessions
          </h3>
          <div className="flex flex-col gap-2">
            {sessions.slice(0, 8).map(s => (
              <div key={s._id}
                className="flex items-center justify-between p-3 bg-dark-900/60 rounded-xl border border-white/6 text-sm">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${s.status === 'open' ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
                  <div>
                    <p className="font-medium text-slate-200">{fmt(s.openedAt)}</p>
                    <p className="text-xs text-slate-500">{dur(s)} · {s.status === 'open' ? 'Active' : 'Closed'}</p>
                  </div>
                </div>
                <div className="text-right">
                  {s.closingAmount > 0 && (
                    <p className="font-semibold text-emerald-400">₹{(s.closingAmount||0).toFixed(2)}</p>
                  )}
                  <p className="text-xs text-slate-500">{s.status === 'open' ? 'In progress' : 'Final sale'}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SessionManager;
