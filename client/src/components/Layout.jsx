import { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Store, Grid, ChefHat, LogOut, PackageOpen, Menu, X, Wifi, User, Mail, ShieldAlert } from 'lucide-react';

const Layout = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(true);
  const [isOnline, setIsOnline] = useState(true);
  const [adminUser, setAdminUser] = useState({ name: 'Admin User', email: 'admin@system.local' });
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    try {
      const userStr = localStorage.getItem('pos_user') || sessionStorage.getItem('pos_user');
      if (userStr && userStr !== "undefined" && userStr !== "null") {
        try {
          const user = JSON.parse(userStr);
          if (user && typeof user === 'object' && user.name) {
             setAdminUser({
               name: user.name,
               email: user.email || 'admin@system.local'
             });
          }
        } catch (parseError) {
          console.error("Layout JSON parse error:", parseError);
        }
      }
    } catch(e) {
      console.error("Layout session parse error:", e);
    }
    
    // Simulate connection status
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);
  
  const handleLogout = () => {
    localStorage.removeItem('pos_token');
    localStorage.removeItem('pos_user');
    sessionStorage.removeItem('pos_token');
    sessionStorage.removeItem('pos_user');
    navigate('/login');
  };

  return (
    <div className="h-screen bg-dark-950 aurora-bg flex overflow-hidden font-inter text-indigo-100 transition-colors duration-500">
      {/* Sidebar Navigation */}
      <aside className={`bg-dark-900/60 backdrop-blur-2xl border-r border-indigo-500/10 flex flex-col justify-between shrink-0 shadow-[4px_0_24px_rgba(0,0,0,0.5)] z-20 transition-all duration-300 ${isOpen ? 'w-64' : 'w-20'}`}>
        <div>
          <div className={`p-4 flex items-center ${isOpen ? 'justify-between' : 'justify-center'} border-b border-indigo-500/10`}>
             <button onClick={() => setIsOpen(!isOpen)} className="p-2 bg-dark-800/50 hover:bg-primary-500/20 rounded-xl transition-all text-indigo-300 hover:text-primary-400 border border-indigo-500/5 hover:border-primary-500/30">
                {isOpen ? <X size={20} /> : <Menu size={20} />}
             </button>
             {isOpen && (
               <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-2">
                 <div className="bg-gradient-to-br from-primary-500 to-accent-500 w-8 h-8 rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(20,184,166,0.4)]">
                    <Store className="text-white" size={16} />
                 </div>
                 <h1 className="text-lg font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-primary-200 to-accent-200 uppercase">Odoo Cafe</h1>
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
                  `flex items-center rounded-xl transition-all duration-300 ${isOpen ? 'gap-4 px-4 py-3' : 'justify-center py-3 px-0'} ${
                    isActive 
                      ? 'bg-gradient-to-r from-primary-500/20 to-transparent text-primary-300 font-bold border-l-2 border-primary-400 shadow-[inset_4px_0_10px_rgba(20,184,166,0.1)]' 
                      : 'text-indigo-300/70 hover:bg-white/5 hover:text-indigo-100 border-l-2 border-transparent'
                  }`
                }
                title={!isOpen ? label : undefined}
              >
                {({ isActive }) => (
                  <>
                    <Icon size={22} className={isActive ? "text-primary-400" : "shrink-0"} />
                    {isOpen && <span className="animate-in fade-in tracking-wide">{label}</span>}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-indigo-500/10 flex flex-col gap-2">
          <button 
             onClick={handleLogout}
             className={`w-full flex items-center transition-all duration-300 rounded-xl ${isOpen ? 'gap-3 px-4 py-3 text-indigo-300/70 hover:text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/30 border border-transparent' : 'justify-center py-3 text-indigo-300/70 hover:text-rose-400'}`}
             title={!isOpen ? "Log out" : undefined}
          >
             <LogOut size={22} className={isOpen ? "shrink-0" : ""} />
             {isOpen && <span className="font-medium animate-in fade-in tracking-wide">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Pane */}
      <main className="flex-1 w-full relative z-10 mx-auto overflow-hidden flex flex-col">
        {/* Top Navigation Bar */}
        <header className="h-16 shrink-0 bg-dark-900/40 backdrop-blur-md border-b border-indigo-500/10 flex items-center justify-between px-6 z-20 w-full transition-all shadow-[0_4px_30px_rgba(0,0,0,0.1)]">
           <div>
             {/* Left placeholder for breadcrumbs/titles if needed */}
           </div>
           
           <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 text-sm font-medium">
                 {isOnline ? (
                    <div className="flex items-center gap-2 text-primary-400 bg-primary-500/10 px-3 py-1.5 rounded-full border border-primary-500/20 shadow-[0_0_10px_rgba(20,184,166,0.1)]">
                       <Wifi size={14} className="animate-pulse" />
                       <span className="tracking-widest uppercase text-xs">Online</span>
                    </div>
                 ) : (
                    <div className="flex items-center gap-2 text-rose-400 bg-rose-500/10 px-3 py-1.5 rounded-full border border-rose-500/20">
                       <Wifi size={14} />
                       <span className="tracking-widest uppercase text-xs">Offline</span>
                    </div>
                 )}
              </div>
              
              <div className="relative border-l border-indigo-500/20 pl-6 flex items-center justify-center">
                 <button 
                    onClick={() => setIsProfileOpen(!isProfileOpen)} 
                    className="flex items-center gap-3 group text-left transition-transform duration-300 hover:scale-[1.02] cursor-pointer"
                 >
                    <div className="text-right hidden sm:block">
                       <span className="text-sm font-black text-indigo-100 leading-none group-hover:text-primary-400 transition-colors block uppercase tracking-wide">{adminUser?.name || 'Admin User'}</span>
                       <span className="text-[10px] text-primary-400 font-bold mt-0.5 uppercase tracking-widest block">System Cashier</span>
                    </div>
                    <div className={`w-10 h-10 rounded-full bg-gradient-to-tr from-accent-500 to-primary-500 p-0.5 shadow-[0_0_15px_rgba(168,85,247,0.3)] transition-all ${isProfileOpen ? 'ring-2 ring-primary-400 ring-offset-2 ring-offset-dark-950 scale-110' : ''}`}>
                       <div className="w-full h-full bg-dark-900 rounded-full flex items-center justify-center border border-dark-800 pointer-events-none">
                          <User size={18} className={isProfileOpen ? 'text-primary-400' : 'text-indigo-200'} />
                       </div>
                    </div>
                 </button>

                 {/* Profile Dropdown */}
                 {isProfileOpen && (
                    <>
                       {/* Invisible overlay to close dropdown precisely */}
                       <div className="fixed inset-0 z-40" onClick={() => setIsProfileOpen(false)}></div>
                       
                       <div className="absolute top-[52px] right-0 w-72 glass-panel border border-primary-500/30 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5),0_0_20px_rgba(20,184,166,0.1)] z-50 overflow-hidden animate-in fade-in slide-in-from-top-4 origin-top-right">
                          <div className="p-5 border-b border-indigo-500/10 bg-dark-900/60 flex flex-col gap-1 backdrop-blur-xl relative">
                             <div className="absolute top-0 right-0 w-24 h-24 bg-primary-500/10 rounded-full blur-2xl"></div>
                             <span className="font-black text-lg text-indigo-50 tracking-wider relative z-10">{adminUser?.name || 'Admin User'}</span>
                             <div className="flex items-center gap-2 text-indigo-300/80 text-xs font-semibold relative z-10">
                                <Mail size={12} className="text-primary-400" /> {adminUser?.email || 'admin@system.local'}
                             </div>
                          </div>
                          <div className="p-3 bg-dark-950/80 flex flex-col gap-2">
                             <div className="flex items-center gap-3 p-3 bg-dark-900/50 rounded-xl border border-indigo-500/10 shadow-inner">
                                <ShieldAlert size={18} className="text-accent-400 shrink-0" />
                                <div className="flex flex-col">
                                   <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-500">Clearance Level</span>
                                   <span className="text-sm font-bold text-accent-300">Manager / Cashier</span>
                                </div>
                             </div>
                             
                             <button 
                                onClick={handleLogout}
                                className="mt-2 w-full flex items-center justify-center gap-2 p-3 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-bold border border-rose-500/20 hover:border-rose-500/40 rounded-xl transition-all uppercase tracking-widest text-sm shadow-inner cursor-pointer"
                             >
                                <LogOut size={16} strokeWidth={2.5}/> System Logout
                             </button>
                          </div>
                       </div>
                    </>
                 )}
              </div>
           </div>
        </header>
        
        {/* Page Content */}
        <div className="flex-1 overflow-auto p-4 lg:p-6 w-full relative z-0">
            <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
