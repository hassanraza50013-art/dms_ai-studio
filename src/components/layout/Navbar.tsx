import React from 'react';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import { LogOut, User, Bell, Search, Globe, Menu, Sun, Moon } from 'lucide-react';
import { Link } from 'react-router-dom';

import { ContextSelector } from './ContextSelector';
import { ModuleDropdown } from './ModuleDropdown';

export function Navbar() {
  const { user, clearAuth } = useAuthStore();
  const { toggleSidebar, notificationCount, theme, toggleTheme } = useUIStore();

  return (
    <header className="h-14 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between px-4 z-50">
      <div className="flex items-center gap-3 lg:gap-4 flex-1 min-w-0">
        <button 
          onClick={toggleSidebar}
          className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors shrink-0"
        >
          <Menu size={20} />
        </button>
        
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 bg-slate-950 dark:bg-white rounded-xl flex items-center justify-center text-white dark:text-slate-950 font-black text-xl shadow-lg ring-4 ring-slate-100 dark:ring-slate-800">
            V
          </div>
          <span className="font-black text-lg hidden sm:inline tracking-tight">Visionary<span className="text-primary">Command</span></span>
        </div>

        <div className="h-6 w-[1px] bg-slate-200 dark:bg-slate-800 mx-1 lg:mx-2 hidden md:block shrink-0"></div>

        <div className="hidden md:flex items-center gap-2 lg:gap-3 flex-1 min-w-0">
          <ContextSelector />
          <ModuleDropdown />
        </div>
      </div>

      <div className="flex items-center gap-2 lg:gap-3 shrink-0">
        <div className="relative hidden lg:block group">
          <Search className="absolute left-3.5 top-2.5 text-slate-400 group-focus-within:text-primary transition-colors" size={16} />
          <input 
            type="text" 
            placeholder="Search..." 
            className="pl-11 pr-4 py-2 bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-2xl text-sm w-36 xl:w-48 focus:ring-4 focus:ring-primary/10 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all font-medium"
          />
        </div>

        <button 
          onClick={toggleTheme}
          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-600 dark:text-slate-300"
        >
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>

        <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full relative text-slate-600 dark:text-slate-300">
          <Bell size={20} />
          {notificationCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-danger text-white text-[10px] flex items-center justify-center rounded-full">
              {notificationCount}
            </span>
          )}
        </button>

        <div className="h-8 w-[1px] bg-slate-200 dark:bg-slate-800 mx-1"></div>

        <div className="flex items-center gap-3 pl-3 border-l border-slate-200 dark:border-slate-800 ml-1 h-full">
          <div className="flex flex-col items-end hidden md:flex">
            <span className="text-sm font-bold text-slate-900 dark:text-white leading-none mb-1">{user?.name ? user.name.split(' ')[0] : 'Authorized User'}</span>
          </div>
          <div className="group relative h-full flex items-center">
            <button className="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center overflow-hidden hover:ring-2 hover:ring-primary transition-all">
              {user?.avatar_url ? (
                <img src={user.avatar_url} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <User size={20} />
              )}
            </button>
            
            {/* Invisible bridge to keep hover state active */}
            <div className="absolute top-full right-0 w-48 h-3"></div>
            
            <div className="absolute right-0 top-[calc(100%+8px)] w-48 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all z-50">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xl py-1">
                <Link to="/profile" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800">
                  <User size={16} /> Profile Settings
                </Link>
                <div className="h-[1px] bg-slate-100 dark:bg-slate-800 my-1"></div>
                <button 
                  onClick={clearAuth}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-danger hover:bg-red-50 dark:hover:bg-red-950/20"
                >
                  <LogOut size={16} /> Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
