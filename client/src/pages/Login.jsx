import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Store, KeyRound, Mail, Lock } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      // For standard hackathon demo: just post payload to login
      const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
      localStorage.setItem('pos_token', res.data.token);
      localStorage.setItem('pos_user', JSON.stringify(res.data.user));
      navigate('/floor');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid Request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center -mt-16">
      
      {/* Brand Header */}
      <div className="flex flex-col items-center mb-8 gap-3">
        <div className="w-16 h-16 bg-primary-600 rounded flex items-center justify-center shadow-lg shadow-primary-600/30">
          <Store size={32} className="text-white" />
        </div>
        <h1 className="text-3xl font-bold text-gray-100 tracking-wider">Odoo POS Cafe</h1>
        <p className="text-gray-500 font-medium tracking-widest text-sm uppercase">Secure System Login</p>
      </div>

      {/* Login Box */}
      <div className="w-full max-w-sm bg-gray-900 border border-gray-800 p-8 rounded shadow-2xl">
        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/50 rounded text-red-500 text-sm font-medium text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm text-gray-400 font-semibold uppercase tracking-wider ml-1">Email / Username</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 text-gray-500" size={18} />
              <input 
                type="email" 
                autoFocus
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-950 border border-gray-800 rounded pl-10 pr-4 py-2.5 text-gray-100 focus:outline-none focus:border-primary-500 transition-colors"
                placeholder="admin@cafe.com"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5 mt-2">
            <label className="text-sm text-gray-400 font-semibold uppercase tracking-wider ml-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 text-gray-500" size={18} />
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-950 border border-gray-800 rounded pl-10 pr-4 py-2.5 text-gray-100 focus:outline-none focus:border-primary-500 transition-colors"
                placeholder="••••••••"
              />
            </div>
          </div>
          
          <button 
            type="submit" 
            disabled={loading || !email || !password}
            className="w-full btn-primary py-3 mt-4 flex justify-center items-center gap-2 font-bold uppercase tracking-wider shadow-lg shadow-primary-600/20"
          >
            {loading ? 'Logging in...' : 'Log In'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
