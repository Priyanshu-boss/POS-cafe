import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import axios from 'axios';
import { Settings, CreditCard, Banknote, QrCode, Save, CheckCircle2, ToggleLeft, ToggleRight, Info } from 'lucide-react';
import { API_BASE_URL } from '../config';

const METHOD_ICONS = { cash: Banknote, digital: CreditCard, upi: QrCode };

const POSSettings = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading]   = useState(true);
  const [saved, setSaved]       = useState(false);
  const [upiId, setUpiId]       = useState('');
  const [upiName, setUpiName]   = useState('');

  const fetch = () => {
    axios.get(`${API_BASE_URL}/api/settings`)
      .then(r => { setSettings(r.data); setUpiId(r.data.upiId || ''); setUpiName(r.data.upiName || ''); })
      .catch(console.error)
      .finally(() => setLoading(false));
  };
  useEffect(fetch, []);

  const toggleMethod = (id) => {
    setSettings(prev => ({
      ...prev,
      paymentMethods: prev.paymentMethods.map(m =>
        m.id === id ? { ...m, enabled: !m.enabled } : m
      ),
    }));
  };

  const save = async () => {
    try {
      await axios.put(`${API_BASE_URL}/api/settings`, {
        paymentMethods: settings.paymentMethods,
        upiId,
        upiName,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e) { console.error(e); }
  };

  const inputCls = `w-full bg-dark-900/80 border border-white/8 rounded-xl px-4 py-2.5 text-slate-100 text-sm
    focus:outline-none focus:border-primary-500/50 focus:ring-2 focus:ring-primary-500/8 transition-all placeholder:text-slate-600`;

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-400 text-sm">Loading settings...</div>;

  return (
    <div className="max-w-2xl mx-auto pb-10">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
          <Settings size={20} className="text-primary-400" /> POS Settings
        </h2>
        <p className="text-sm text-slate-400 mt-0.5">Configure payment methods, UPI, and POS behaviour</p>
      </div>

      {/* Payment Methods */}
      <div className="glass-panel p-5 mb-5">
        <h3 className="text-sm font-semibold text-slate-200 mb-4 flex items-center gap-2">
          <CreditCard size={15} className="text-primary-400" /> Payment Methods
        </h3>

        <div className="flex flex-col gap-3">
          {(settings?.paymentMethods || []).map(method => {
            const Icon = METHOD_ICONS[method.id] || CreditCard;
            return (
              <div key={method.id}
                className="flex items-center justify-between p-4 bg-dark-900/60 rounded-xl border border-white/6 hover:border-white/10 transition-all">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all
                    ${method.enabled ? 'bg-primary-600/20 border border-primary-500/30' : 'bg-dark-800 border border-white/6'}`}>
                    <Icon size={18} className={method.enabled ? 'text-primary-400' : 'text-slate-500'} />
                  </div>
                  <div>
                    <p className={`text-sm font-medium ${method.enabled ? 'text-slate-100' : 'text-slate-500'}`}>{method.label}</p>
                    <p className="text-xs text-slate-500">{method.enabled ? 'Enabled at checkout' : 'Hidden at checkout'}</p>
                  </div>
                </div>
                <button onClick={() => toggleMethod(method.id)} className="text-slate-400 hover:text-primary-400 transition-colors">
                  {method.enabled
                    ? <ToggleRight size={28} className="text-primary-400" />
                    : <ToggleLeft size={28} className="text-slate-500" />
                  }
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* UPI Settings */}
      {settings?.paymentMethods?.find(m => m.id === 'upi')?.enabled && (
        <div className="glass-panel p-5 mb-5">
          <h3 className="text-sm font-semibold text-slate-200 mb-4 flex items-center gap-2">
            <QrCode size={15} className="text-accent-400" /> UPI Configuration
          </h3>

          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-400 ml-1">UPI ID</label>
              <input value={upiId} onChange={e => setUpiId(e.target.value)}
                placeholder="e.g. 123@ybl.com or cafe@upi" className={inputCls} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-400 ml-1">Display Name</label>
              <input value={upiName} onChange={e => setUpiName(e.target.value)}
                placeholder="e.g. Odoo Cafe" className={inputCls} />
            </div>
            <div className="flex items-start gap-2 p-3 bg-primary-500/5 rounded-xl border border-primary-500/15 text-xs text-slate-400">
              <Info size={14} className="text-primary-400 shrink-0 mt-0.5" />
              <span>A QR code will be generated from this UPI ID and shown to customers during checkout. Make sure the UPI ID is valid and accepts payments.</span>
            </div>

            {/* Real QR Code Preview */}
            {upiId && (
              <div className="flex flex-col items-center gap-2 p-4 bg-dark-900/60 rounded-xl border border-white/6">
                <p className="text-xs text-slate-500 mb-1">QR Preview — scan to test</p>
                <div className="p-3 bg-white rounded-2xl shadow-lg">
                  <QRCodeSVG
                    value={`upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(upiName || 'Odoo Cafe')}&cu=INR`}
                    size={160}
                    level="H"
                    includeMargin={false}
                  />
                </div>
                <p className="text-[11px] text-slate-400 font-medium">{upiId}</p>
                <p className="text-[10px] text-slate-600">Opens in GPay / PhonePe / Paytm</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Save button */}
      <button onClick={save}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm
          bg-primary-600 hover:bg-primary-500 text-white transition-all shadow-md">
        {saved ? <><CheckCircle2 size={16} /> Saved!</> : <><Save size={16} /> Save Settings</>}
      </button>
    </div>
  );
};

export default POSSettings;
