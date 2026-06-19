import React, { useState, useRef, useEffect } from 'react';
import { usePermissions } from '../../hooks/usePermissions';
import { useUIStore } from '../../store/uiStore';
import { useNavigate } from 'react-router-dom';
import { clsx } from 'clsx';
import * as Icons from 'lucide-react';

export function ModuleDropdown() {
  const { getAccessibleModules } = usePermissions();
  const { activeModule, setActiveModule } = useUIStore();
  const accessibleModules = getAccessibleModules();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const activeModuleData = accessibleModules.find(m => m.id === activeModule) || accessibleModules[0];
  const ActiveIcon = activeModuleData ? (Icons as any)[activeModuleData.icon] || Icons.Grid : Icons.Grid;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleModuleClick = (moduleId: string) => {
    setActiveModule(moduleId);
    setIsOpen(false);
    if (moduleId === 'dashboard') {
      navigate('/dashboard');
    } else {
      const module = accessibleModules.find(m => m.id === moduleId);
      if (module?.subModules && module.subModules.length > 0) {
        navigate(module.subModules[0].path);
      } else {
        navigate(`/${moduleId}`);
      }
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors text-sm font-medium border border-slate-200 dark:border-slate-700"
      >
        <ActiveIcon size={16} className="text-primary" />
        <span className="hidden lg:inline-block text-slate-700 dark:text-slate-300 max-w-[150px] truncate">
          {activeModuleData?.name || 'Modules'}
        </span>
        <Icons.ChevronDown size={14} className={clsx("text-slate-500 transition-transform", isOpen && "rotate-180")} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xl py-1 z-50">
          {accessibleModules.map((module) => {
            const IconComponent = (Icons as any)[module.icon] || Icons.HelpCircle;
            const isActive = activeModule === module.id;

            return (
              <button
                key={module.id}
                onClick={() => handleModuleClick(module.id)}
                className={clsx(
                  "w-full px-4 py-2 flex items-center gap-3 text-sm text-left transition-colors",
                  isActive
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                )}
              >
                <IconComponent size={16} className={clsx(isActive ? "text-primary" : "text-slate-400")} />
                {module.name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
