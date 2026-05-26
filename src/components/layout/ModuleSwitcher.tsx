import React from 'react';
import { usePermissions } from '../../hooks/usePermissions';
import { useUIStore } from '../../store/uiStore';
import { useNavigate, useLocation } from 'react-router-dom';
import { clsx } from 'clsx';
import * as Icons from 'lucide-react';

export function ModuleSwitcher() {
  const { getAccessibleModules } = usePermissions();
  const { activeModule, setActiveModule } = useUIStore();
  const accessibleModules = getAccessibleModules();
  const navigate = useNavigate();
  const location = useLocation();

  const handleModuleClick = (moduleId: string) => {
    setActiveModule(moduleId);
    if (moduleId === 'dashboard') {
      navigate('/dashboard');
    } else {
      // Find the first submodule to navigate to
      const module = accessibleModules.find(m => m.id === moduleId);
      if (module?.subModules && module.subModules.length > 0) {
        navigate(module.subModules[0].path);
      } else {
        navigate(`/${moduleId}`);
      }
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 h-12 flex items-center px-4 overflow-x-auto no-scrollbar gap-1">
      {accessibleModules.map((module) => {
        const IconComponent = (Icons as any)[module.icon] || Icons.HelpCircle;
        const isActive = activeModule === module.id;

        return (
          <button
            key={module.id}
            onClick={() => handleModuleClick(module.id)}
            className={clsx(
              "px-3 h-9 rounded-md flex items-center gap-2 text-sm font-medium transition-all whitespace-nowrap",
              isActive 
                ? "bg-primary/10 text-primary" 
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            )}
          >
            <IconComponent size={16} className={clsx(isActive ? "text-primary" : "text-slate-400")} />
            {module.name}
          </button>
        );
      })}
    </div>
  );
}
