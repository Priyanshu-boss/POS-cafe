import { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Store, Grid, ChefHat, LogOut, PackageOpen,
  Menu, X, Wifi, User, Mail, ShieldCheck, Settings, PlayCircle, Monitor
} from 'lucide-react';

const Layout = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen]             = useState(true);
  const [isOnline, setIsOnline]         = useState(true);
  const [adminUser, setAdminUser]       = useState({ name: 'Admin User', email: 'admin@system.local' });
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    try {
      const userStr = localStorage.getItem('pos_user') || sessionStorage.getItem('pos_user');
      if (userStr && userStr !== 'undefined' && userStr !== 'null') {
        const user = JSON.parse(userStr);
        if (user?.name) setAdminUser({ name: user.name, email: user.email || 'admin@system.local' });
      }
    } catch (e) { /* silent */ }

    const handleOnline  = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online',  handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online',  handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleLogout = () => {
    ['pos_token', 'pos_user'].forEach(k => {
      localStorage.removeItem(k);
      sessionStorage.removeItem(k);
    });
    navigate('/login');
  };

  const navGroups = [
    {
      label: 'Main',
      items: [
        { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { to: '/floor',     icon: Grid,            label: 'Floor Plan' },
        { to: '/pos',       icon: Store,           label: 'POS Terminal' },
        { to: '/kitchen',   icon: ChefHat,         label: 'Kitchen' },
      ]
    },
    {
      label: 'Management',
      items: [
        { to: '/products', icon: PackageOpen,  label: 'Menu Items' },
        { to: '/session',  icon: PlayCircle,   label: 'Session' },
        { to: '/settings', icon: Settings,     label: 'POS Settings' },
      ]
    }
  ];

  const linkCls = (isActive) =>
    `flex items-center rounded-xl transition-all duration-150 ${isOpen ? 'gap-3 px-3 py-2.5' : 'justify-center py-2.5 px-0'}
    ${isActive
      ? 'bg-primary-500/15 text-primary-300 border border-primary-500/20'
      : 'text-slate-400 hover:text-slate-100 hover:bg-white/5 border border-transparent'
    }`;

  return (
    <div className="h-screen bg-dark-950 aurora-bg flex overflow-hidden font-inter text-slate-200">

      {/* ── Sidebar ── */}
      <aside className={`
        flex flex-col justify-between shrink-0 z-20 transition-all duration-300 ease-in-out
        bg-dark-900/70 backdrop-blur-2xl border-r border-white/6 shadow-[2px_0_16px_rgba(0,0,0,0.3)]
        ${isOpen ? 'w-60' : 'w-[68px]'}
      `}>
        <div className="flex flex-col h-full overflow-hidden">
          {/* Logo row */}
          <div className={`h-14 shrink-0 flex items-center border-b border-white/6 px-3 gap-3 ${isOpen ? 'justify-between' : 'justify-center'}`}>
            {isOpen && (
              <div className="flex items-center gap-2.5 overflow-hidden">
                <div className="w-8 h-8 rounded-xl bg-primary-600/80 flex items-center justify-center shadow-sm shrink-0">
                  <Store size={15} className="text-white" />
                </div>
                <span className="font-bold text-[15px] text-slate-100 tracking-tight whitespace-nowrap">Odoo Cafe</span>
              </div>
            )}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-white/6 transition-colors shrink-0"
            >
              {isOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>

          {/* Nav groups */}
          <nav className="flex-1 overflow-y-auto p-2 mt-1 flex flex-col gap-4">
            {navGroups.map(group => (
              <div key={group.label}>
                {isOpen && (
                  <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest px-3 mb-1.5">{group.label}</p>
                )}
                <div className="flex flex-col gap-1">
                  {group.items.map(({ to, icon: Icon, label }) => (
                    <NavLink
                      key={to}
                      to={to}
                      title={!isOpen ? label : undefined}
                      className={({ isActive }) => linkCls(isActive)}
                    >
                      {({ isActive }) => (
                        <>
                          <Icon size={19} className={`shrink-0 ${isActive ? 'text-primary-400' : ''}`} />
                          {isOpen && (
                            <span className={`text-sm font-medium truncate ${isActive ? 'text-primary-300' : ''}`}>
                              {label}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  ))}
                </div>
              </div>
            ))}

            {/* Customer Display shortcut */}
            {isOpen && (
              <div>
                <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest px-3 mb-1.5">Display</p>
                <button
                  onClick={() => window.open('/display', '_blank', 'width=900,height=600')}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-slate-100 hover:bg-white/5 border border-transparent transition-all duration-150"
                >
                  <Monitor size={19} className="shrink-0" />
                  <span className="truncate">Customer Display</span>
                </button>
              </div>
            )}
          </nav>
        </div>

        {/* Bottom: logout */}
        <div className="p-2 border-t border-white/6 shrink-0">
          <button
            onClick={handleLogout}
            title={!isOpen ? 'Logout' : undefined}
            className={`w-full flex items-center rounded-xl transition-all duration-150 text-slate-400 hover:text-rose-300 hover:bg-rose-500/8
              ${isOpen ? 'gap-3 px-3 py-2.5' : 'justify-center py-2.5 px-0'}`}
          >
            <LogOut size={19} className="shrink-0" />
            {isOpen && <span className="text-sm font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main className="flex-1 flex flex-col overflow-hidden relative z-10">

        {/* Top bar */}
        <header className="h-14 shrink-0 flex items-center justify-between px-5 border-b border-white/6 bg-dark-900/50 backdrop-blur-md z-20">
          <div /> {/* breadcrumb placeholder */}

          <div className="flex items-center gap-4">
            {/* Online pill */}
            <div className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border
              ${isOnline
                ? 'text-primary-400 bg-primary-500/8 border-primary-500/20'
                : 'text-rose-400 bg-rose-500/8 border-rose-500/20'}`}>
              <Wifi size={13} />
              <span>{isOnline ? 'Online' : 'Offline'}</span>
            </div>

            {/* Profile */}
            <div className="relative pl-4 border-l border-white/8">
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2.5 group"
              >
                <div className="text-right hidden sm:block">
                  <span className="text-[13px] font-semibold text-slate-100 block group-hover:text-primary-300 transition-colors leading-tight">
                    {adminUser?.name || 'Admin'}
                  </span>
                  <span className="text-[11px] text-slate-500 block leading-tight">Cashier</span>
                </div>
                <div className={`w-9 h-9 rounded-full bg-primary-600/30 border-2 flex items-center justify-center transition-all
                  ${isProfileOpen ? 'border-primary-400/60' : 'border-white/10 group-hover:border-primary-400/40'}`}>
                  <User size={16} className="text-slate-300" />
                </div>
              </button>

              {/* Dropdown */}
              {isProfileOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsProfileOpen(false)} />
                  <div className="absolute top-12 right-0 w-64 z-50 glass-panel border border-white/10 shadow-xl animate-in fade-in slide-in-from-top-2 duration-150 origin-top-right">
                    <div className="p-4 border-b border-white/6">
                      <p className="font-semibold text-slate-100 text-sm">{adminUser?.name || 'Admin'}</p>
                      <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
                        <Mail size={11} className="text-primary-400" />
                        {adminUser?.email}
                      </div>
                    </div>
                    <div className="p-3 flex flex-col gap-2">
                      <div className="flex items-center gap-2.5 p-3 bg-dark-900/60 rounded-xl border border-white/5">
                        <ShieldCheck size={16} className="text-accent-400 shrink-0" />
                        <div>
                          <p className="text-[10px] text-slate-500 uppercase tracking-wider">Role</p>
                          <p className="text-sm font-medium text-slate-200">Manager / Cashier</p>
                        </div>
                      </div>
                      <NavLink to="/session"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-2 p-2.5 text-sm text-slate-400 hover:text-slate-100 hover:bg-white/5 rounded-xl transition-all">
                        <PlayCircle size={15} className="text-primary-400" /> Manage Session
                      </NavLink>
                      <NavLink to="/settings"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-2 p-2.5 text-sm text-slate-400 hover:text-slate-100 hover:bg-white/5 rounded-xl transition-all">
                        <Settings size={15} className="text-primary-400" /> POS Settings
                      </NavLink>
                      <button
                        onClick={handleLogout}
                        className="flex items-center justify-center gap-2 p-2.5 text-sm font-medium text-rose-400 bg-rose-500/8 hover:bg-rose-500/15 border border-rose-500/20 rounded-xl transition-all"
                      >
                        <LogOut size={15} /> Sign out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Page outlet */}
        <div className="flex-1 overflow-auto p-4 lg:p-5 w-full relative z-0">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
