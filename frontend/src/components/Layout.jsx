import { useContext, useState, useEffect } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  LayoutDashboard, BookOpen, AlertTriangle, Settings, 
  LogOut, Menu, Bell, Search, Moon, Sun, X 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Layout = () => {
  const { user, logout } = useContext(AuthContext);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // Check initial color scheme
    if (document.documentElement.classList.contains('dark')) {
      setIsDark(true);
    }
  }, []);

  const toggleTheme = () => {
    document.documentElement.classList.toggle('dark');
    setIsDark(!isDark);
  };

  const navLinks = {
    Admin: [
      { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
      { name: 'Settings', path: '/settings', icon: Settings },
    ],
    Teacher: [
      { name: 'My Classes', path: '/teacher', icon: BookOpen },
    ],
    Student: [
      { name: 'Overview', path: '/student', icon: LayoutDashboard },
    ],
  };

  const links = navLinks[user?.role] || [];

  const SidebarContent = () => (
    <>
      <div className="p-6 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-lg shadow-indigo-600/30">
            A
          </div>
          <h1 className="text-xl font-display font-bold tracking-tight dark:text-white">AlertSys</h1>
        </div>
      </div>

      <nav className="flex-1 px-4 py-8 space-y-1">
        <p className="px-3 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">Menu</p>
        {links.map(link => {
          const Icon = link.icon;
          return (
            <NavLink 
              key={link.path} 
              to={link.path} 
              end
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => 
                `flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-xl transition-all ${
                  isActive 
                    ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              {link.name}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800">
        <button 
          onClick={logout} 
          className="w-full px-3 py-2.5 flex items-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-all"
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </button>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 font-sans overflow-hidden">
      
      {/* Desktop Sidebar */}
      <aside className="w-72 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 hidden md:flex flex-col z-20">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-slate-900/50 z-30 md:hidden backdrop-blur-sm"
            />
            <motion.aside 
              initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }} transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
              className="fixed inset-y-0 left-0 w-72 bg-white dark:bg-slate-900 shadow-2xl z-40 flex flex-col md:hidden"
            >
               <button onClick={() => setSidebarOpen(false)} className="absolute right-4 top-6 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                  <X className="w-6 h-6" />
               </button>
               <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden relative">
         
         {/* Top Navbar */}
         <header className="h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 md:px-8 shrink-0 z-10 sticky top-0">
            <div className="flex items-center gap-4">
              <button onClick={() => setSidebarOpen(true)} className="md:hidden text-slate-500 hover:text-slate-800 dark:hover:text-white">
                 <Menu className="w-6 h-6" />
              </button>
              
              <div className="hidden md:flex items-center bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg w-64 border border-transparent focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all">
                 <Search className="w-4 h-4 text-slate-400" />
                 <input 
                   type="text" 
                   placeholder="Search anything..." 
                   className="bg-transparent border-none outline-none text-sm ml-2 w-full dark:text-white placeholder:text-slate-400"
                 />
              </div>
            </div>

            <div className="flex items-center gap-3 md:gap-5">
               <button onClick={toggleTheme} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                  {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
               </button>

               <button onClick={() => alert('No new notifications at this time.')} className="relative p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors hidden md:block">
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border border-white dark:border-slate-900"></span>
               </button>

               <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 hidden md:block"></div>

               <div className="flex items-center gap-3 cursor-pointer select-none">
                 <div className="hidden md:block text-right">
                    <p className="text-sm font-semibold dark:text-white leading-none">{user?.name}</p>
                    <p className="text-xs text-slate-500 mt-1 leading-none">{user?.role}</p>
                 </div>
                 <div className="w-9 h-9 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-sm select-none border border-indigo-200 dark:border-indigo-800/50">
                    {user?.name.charAt(0)}
                 </div>
               </div>
            </div>
         </header>
         
         <div className="flex-1 overflow-y-auto w-full p-4 md:p-8">
            <Outlet />
         </div>
      </main>

    </div>
  );
};

export default Layout;
