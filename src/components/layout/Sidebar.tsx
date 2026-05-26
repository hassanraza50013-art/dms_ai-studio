import React from 'react';
import { useUIStore } from '../../store/uiStore';
import { MODULE_REGISTRY } from '../../lib/moduleRegistry';
import { NavLink } from 'react-router-dom';
import { clsx } from 'clsx';
import * as Icons from 'lucide-react';
import { ChevronRight, ChevronLeft } from 'lucide-react';

export function Sidebar() {
  const { activeModule, sidebarCollapsed, setSidebarCollapsed } = useUIStore();
  const currentModule = activeModule ? MODULE_REGISTRY[activeModule] : null;

  if (!currentModule || !currentModule.subModules) return null;

  return (
    <aside 
      className={clsx(
        "bg-slate-50 dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 transition-all duration-300 flex flex-col h-full relative",
        sidebarCollapsed ? "w-16" : "w-64"
      )}
    >
      <div className="p-6 pb-2 flex items-center justify-between">
        {!sidebarCollapsed && (
          <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">
            {currentModule.name}
          </h2>
        )}
      </div>

      <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto no-scrollbar py-4">
        {currentModule.subModules.map((sub) => {
          const SubIcon = (Icons as any)[sub.icon || 'CircleDot'] || Icons.CircleDot;
          
          return (
            <NavLink
              key={sub.id}
              to={sub.path}
              className={({ isActive }) => clsx(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-all group relative",
                isActive 
                  ? "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-primary shadow-md shadow-slate-200/50 dark:shadow-none" 
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/40 dark:hover:bg-slate-800/40 hover:text-slate-900 dark:hover:text-white"
              )}
              title={sub.name}
            >
              <SubIcon size={18} className="shrink-0" />
              {!sidebarCollapsed && <span>{sub.name}</span>}
            </NavLink>
          );
        })}
      </nav>

      <button 
        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        className="absolute -right-3 top-20 w-6 h-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full flex items-center justify-center shadow-md z-10 hover:text-primary transition-colors"
      >
        {sidebarCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      <div className="p-4 mt-auto border-t border-slate-200 dark:border-slate-800">
        {!sidebarCollapsed && (
          <div className="bg-slate-100 dark:bg-slate-900 rounded-lg p-3">
            <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Status</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-success animate-pulse"></div>
              <span className="text-xs font-medium">System Online</span>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
