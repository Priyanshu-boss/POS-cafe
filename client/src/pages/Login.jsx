import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { Store, Mail, Lock, User as UserIcon } from 'lucide-react';
import { API_BASE_URL } from '../config';

const Login = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem('pos_token') || sessionStorage.getItem('pos_token');
    if (token) navigate('/floor', { replace: true });
    setIsSignUp(location.pathname === '/signup');
  }, [location.pathname, navigate]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const endpoint = isSignUp ? '/api/auth/signup' : '/api/auth/login';
      const payload  = isSignUp ? { email, password, name } : { email, password };
      const res = await axios.post(`${API_BASE_URL}${endpoint}`, payload);
      if (res.data.token) localStorage.setItem('pos_token', res.data.token);
      if (res.data.user)  localStorage.setItem('pos_user', JSON.stringify(res.data.user));
      navigate('/floor');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = `w-full bg-dark-900/80 border border-white/8 rounded-xl pl-10 pr-4 py-2.5 
    text-slate-100 text-sm placeholder:text-slate-500 
    focus:outline-none focus:border-primary-500/60 focus:ring-2 focus:ring-primary-500/10 transition-all`;

  return (
    <div className="min-h-screen bg-dark-950 aurora-bg flex flex-col items-center justify-center px-4">
      {/* Soft background blobs */}
      <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-primary-500/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/3 w-64 h-64 bg-accent-500/5 rounded-full blur-[80px] pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center w-full max-w-sm">
        {/* Brand */}
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <div className="w-14 h-14 bg-primary-600/80 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-900/40">
            <Store size={28} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-100">Odoo POS Cafe</h1>
            <p className="text-sm text-slate-400 mt-1">
              {isSignUp ? 'Create a new account' : 'Sign in to your workspace'}
            </p>
          </div>
        </div>

        {/* Card */}
        <div className="w-full glass-panel p-7 shadow-xl">
          {error && (
            <div className="mb-5 p-3 bg-rose-500/10 border border-rose-500/25 rounded-xl text-rose-400 text-sm text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleAuth} className="flex flex-col gap-4">
            {isSignUp && (
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-slate-400 ml-1 uppercase tracking-wider">Full Name</label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-3 text-slate-500" size={16} />
                  <input type="text" value={name} onChange={e => setName(e.target.value)}
                    placeholder="John Doe" className={inputClass} />
                </div>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-400 ml-1 uppercase tracking-wider">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 text-slate-500" size={16} />
                <input type="email" autoFocus required value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="admin@cafe.com" className={inputClass} />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-400 ml-1 uppercase tracking-wider">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 text-slate-500" size={16} />
                <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••" className={inputClass} />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !email || !password}
              className="mt-2 w-full bg-primary-600 hover:bg-primary-500 disabled:opacity-40 disabled:cursor-not-allowed
                text-white font-semibold py-2.5 rounded-xl transition-all duration-200 shadow-md text-sm"
            >
              {loading ? 'Please wait...' : isSignUp ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-400">
            {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
            <button
              onClick={() => { setIsSignUp(!isSignUp); setError(''); navigate(isSignUp ? '/login' : '/signup'); }}
              className="text-primary-400 hover:text-primary-300 font-medium hover:underline transition-colors"
            >
              {isSignUp ? 'Sign in' : 'Sign up'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
