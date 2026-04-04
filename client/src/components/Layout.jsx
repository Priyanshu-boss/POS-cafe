import { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Store, Grid, ChefHat, LogOut, PackageOpen, Menu, X, Sun, Moon } from 'lucide-react';

const Layout = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(true);
  const [isLightMode, setIsLightMode] = useState(false);

  useEffect(() => {
    if (isLightMode) {
      document.body.classList.add('light-mode');
    } else {
      document.body.classList.remove('light-mode');
    }
  }, [isLightMode]);
  
  const handleLogout = () => {
    localStorage.removeItem('pos_token');
    localStorage.removeItem('pos_user');
    navigate('/login');
  };

  return (
    <div className="h-screen bg-dark-950 aurora-bg flex flex-col md:flex-row overflow-hidden font-inter text-gray-200 transition-colors duration-500">
      {/* Sidebar Navigation */}
      <aside className={`bg-gray-900/80 backdrop-blur-xl border-r border-gray-800 flex flex-col justify-between shrink-0 shadow-lg z-20 transition-all duration-300 ${isOpen ? 'w-64' : 'w-20'}`}>
        <div>
          <div className={`p-4 flex items-center ${isOpen ? 'justify-between' : 'justify-center'} border-b border-gray-800`}>
             <button onClick={() => setIsOpen(!isOpen)} className="p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white">
                {isOpen ? <X size={20} /> : <Menu size={20} />}
             </button>
             {isOpen && (
               <div className="flex items-center gap-2 animate-in fade-in">
                 <div className="bg-primary-600 w-8 h-8 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(5,150,105,0.5)]">
                    <Store className="text-white" size={16} />
                 </div>
                 <h1 className="text-lg font-black tracking-tighter text-gray-100 uppercase">Odoo Cafe</h1>
               </div>
             )}
          </div>
          
          <nav className="flex flex-col gap-2 p-3 mt-4">
            {[
              { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
              { to: '/floor', icon: Grid, label: 'Floor Plan' },
              { to: '/pos', icon: Store, label: 'POS Terminal' },
              { to: '/kitchen', icon: ChefHat, label: 'Kitchen' },
              { to: '/products', icon: PackageOpen, label: 'Menu' },
            ].map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center rounded-xl transition-all ${isOpen ? 'gap-4 px-4 py-3' : 'justify-center py-3 px-0'} ${
                    isActive 
                      ? 'bg-primary-600/20 text-primary-500 font-bold border-l-2 border-primary-500 shadow-inner' 
                      : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200 border-l-2 border-transparent'
                  }`
                }
                title={!isOpen ? label : undefined}
              >
                <Icon size={22} className="shrink-0" />
                {isOpen && <span className="animate-in fade-in tracking-wide">{label}</span>}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-gray-800 flex flex-col gap-2">
          <button 
             onClick={() => setIsLightMode(!isLightMode)}
             className={`w-full flex items-center transition-colors rounded ${isOpen ? 'gap-3 px-3 py-2 text-gray-400 hover:text-white hover:bg-gray-800' : 'justify-center py-3 text-gray-400 hover:text-white'}`}
             title={!isOpen ? "Toggle Theme" : undefined}
          >
             {isLightMode ? <Moon size={22} className="shrink-0" /> : <Sun size={22} className="shrink-0 text-amber-400" />}
             {isOpen && <span className="font-medium animate-in fade-in">{isLightMode ? 'Dark Theme' : 'Light Theme'}</span>}
          </button>
          <button 
             onClick={handleLogout}
             className={`w-full flex items-center transition-colors rounded ${isOpen ? 'gap-3 px-3 py-2 text-gray-400 hover:text-red-400 hover:bg-red-400/10' : 'justify-center py-3 text-gray-400 hover:text-red-400'}`}
             title={!isOpen ? "Log out" : undefined}
          >
             <LogOut size={22} />
             {isOpen && <span className="font-medium animate-in fade-in tracking-wide">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Pane */}
      <main className="flex-1 w-full relative z-10 mx-auto p-4 lg:p-6 overflow-hidden flex flex-col">
          <Outlet />
      </main>
    </div>
  );
};

export default Layout;
