import React from 'react';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import { useContextStore } from '../../store/contextStore';
import { LogOut, User, Bell, Search, Globe, Menu, Sun, Moon } from 'lucide-react';
import { Link } from 'react-router-dom';

import { OrganizationSelector } from './OrganizationSelector';

export function Navbar() {
  const { user, clearAuth } = useAuthStore();
  const { toggleSidebar, notificationCount, theme, toggleTheme } = useUIStore();
  const { branch_name } = useContextStore();

  return (
    <header className="h-14 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between px-4 z-50">
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleSidebar}
          className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
        >
          <Menu size={20} />
        </button>
        
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-slate-950 dark:bg-white rounded-xl flex items-center justify-center text-white dark:text-slate-950 font-black text-xl shadow-lg ring-4 ring-slate-100 dark:ring-slate-800">
            V
          </div>
          <span className="font-black text-lg hidden sm:inline tracking-tight">Visionary<span className="text-primary">Command</span></span>
        </div>

        <div className="h-6 w-[1px] bg-slate-200 dark:bg-slate-800 mx-2 hidden md:block"></div>

        <div className="hidden md:flex items-center gap-4">
          <OrganizationSelector />
          
          {branch_name && (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Globe size={14} />
              <span className="opacity-50">/</span>
              <span>{branch_name}</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative hidden sm:block group">
          <Search className="absolute left-3.5 top-2.5 text-slate-400 group-focus-within:text-primary transition-colors" size={16} />
          <input 
            type="text" 
            placeholder="Command + K to search..." 
            className="pl-11 pr-4 py-2 bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-2xl text-sm w-72 focus:ring-4 focus:ring-primary/10 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all font-medium"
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

        <div className="flex items-center gap-3 pl-3 border-l border-slate-200 dark:border-slate-800 ml-1">
          <div className="flex flex-col items-end hidden md:flex">
            <span className="text-sm font-bold text-slate-900 dark:text-white leading-none mb-1">{user?.name || 'Authorized User'}</span>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 leading-none">{user?.email}</span>
          </div>
          <div className="group relative">
            <button className="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center overflow-hidden hover:ring-2 hover:ring-primary transition-all">
              {user?.avatar_url ? (
                <img src={user.avatar_url} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <User size={20} />
              )}
            </button>
            <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xl py-1 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all z-50">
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
    </header>
  );
}
