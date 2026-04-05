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
    // Check if already logged in
    const token = localStorage.getItem('pos_token') || sessionStorage.getItem('pos_token');
    if (token) {
      navigate('/floor', { replace: true });
    }

    // Set signup mode based on URL
    if (location.pathname === '/signup') {
      setIsSignUp(true);
    } else {
      setIsSignUp(false);
    }
  }, [location.pathname, navigate]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const endpoint = isSignUp ? '/api/auth/signup' : '/api/auth/login';
      const payload = isSignUp ? { email, password, name } : { email, password };
      const res = await axios.post(`${API_BASE_URL}${endpoint}`, payload);
      
      if (res.data.token) localStorage.setItem('pos_token', res.data.token);
      if (res.data.user) {
        localStorage.setItem('pos_user', JSON.stringify(res.data.user));
      } else {
        localStorage.removeItem('pos_user');
      }
      navigate('/floor');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication Failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-900 flex flex-col items-center justify-center -mt-16">
      <div className="flex flex-col items-center mb-8 gap-3">
        <div className="w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-600/30">
          <Store size={32} className="text-white" />
        </div>
        <h1 className="text-3xl font-bold text-slate-100 tracking-wider">Odoo POS Cafe</h1>
        <p className="text-slate-400 font-medium tracking-widest text-sm uppercase">
          {isSignUp ? 'Create New Account' : 'Secure System Login'}
        </p>
      </div>

      <div className="w-full max-w-sm glass-panel p-8">
        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/40 rounded-xl text-red-400 text-sm font-medium text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleAuth} className="flex flex-col gap-4">
          {isSignUp && (
            <div className="flex flex-col gap-1.5 animate-in fade-in slide-in-from-top-2">
              <label className="text-sm text-slate-400 font-semibold uppercase tracking-wider ml-1">Full Name</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-2.5 text-slate-500" size={18} />
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-dark-900/50 border border-slate-700/50 rounded-xl pl-10 pr-4 py-2.5 text-slate-100 focus:outline-none focus:border-primary-500 transition-colors"
                  placeholder="John Doe"
                />
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-sm text-slate-400 font-semibold uppercase tracking-wider ml-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 text-slate-500" size={18} />
              <input 
                type="email" 
                autoFocus
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-dark-900/50 border border-slate-700/50 rounded-xl pl-10 pr-4 py-2.5 text-slate-100 focus:outline-none focus:border-primary-500 transition-colors"
                placeholder="admin@cafe.com"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5 mt-2">
            <label className="text-sm text-slate-400 font-semibold uppercase tracking-wider ml-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 text-slate-500" size={18} />
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-dark-900/50 border border-slate-700/50 rounded-xl pl-10 pr-4 py-2.5 text-slate-100 focus:outline-none focus:border-primary-500 transition-colors"
                placeholder="••••••••"
              />
            </div>
          </div>
          
          <button 
            type="submit" 
            disabled={loading || !email || !password}
            className="w-full btn-primary py-3 mt-4 flex justify-center items-center gap-2 font-bold uppercase tracking-wider"
          >
            {loading ? 'Processing...' : (isSignUp ? 'Sign Up' : 'Log In')}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-400">
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button 
            onClick={() => { 
               const newMode = !isSignUp;
               setIsSignUp(newMode); 
               setError('');
               navigate(newMode ? '/signup' : '/login');
            }}
            className="text-primary-500 hover:text-primary-400 font-semibold hover:underline"
          >
            {isSignUp ? 'Log in here' : 'Sign up here'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
