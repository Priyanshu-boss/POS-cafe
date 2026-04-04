import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Store, Grid, ChefHat, LogOut } from 'lucide-react';

const Layout = () => {
  const navigate = useNavigate();
  
  const handleLogout = () => {
    localStorage.removeItem('pos_token');
    localStorage.removeItem('pos_user');
    navigate('/login');
  };

  return (
    <div className="h-screen bg-gray-950 flex flex-col md:flex-row overflow-hidden font-inter text-gray-200">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-20 lg:w-64 bg-gray-900 border-r border-gray-800 flex flex-col justify-between shrink-0 shadow-lg z-10">
        <div>
          <div className="p-4 lg:p-6 pb-2 lg:pb-8 flex items-center gap-3">
             <div className="bg-primary-600 w-10 h-10 rounded flex items-center justify-center shrink-0 shadow-sm">
                <Store className="text-white" size={20} />
             </div>
             <h1 className="text-xl font-bold tracking-tight hidden lg:block text-gray-100">Odoo POS</h1>
          </div>
          
          <nav className="flex md:flex-col gap-1 p-3 overflow-x-auto md:overflow-visible">
            {[
              { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
              { to: '/floor', icon: Grid, label: 'Floor Plan' },
              { to: '/pos', icon: Store, label: 'POS Terminal' },
              { to: '/kitchen', icon: ChefHat, label: 'Kitchen Display' },
            ].map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 lg:px-4 py-3 rounded transition-all whitespace-nowrap ${
                    isActive 
                      ? 'bg-primary-600/20 text-primary-500 font-medium border border-primary-500/30' 
                      : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
                  }`
                }
              >
                <Icon size={20} className="shrink-0" />
                <span className="hidden lg:block">{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-4 hidden md:block border-t border-gray-800">
          <button 
             onClick={handleLogout}
             className="w-full flex items-center gap-3 px-3 py-2 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded transition-colors"
          >
             <LogOut size={20} />
             <span className="hidden lg:block font-medium">Log out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Pane */}
      <main className="flex-1 w-full max-w-screen-2xl mx-auto p-4 overflow-hidden flex flex-col">
          <Outlet />
      </main>
    </div>
  );
};

export default Layout;
