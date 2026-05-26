import React, { useState } from 'react';
import { useContextStore } from '../../store/contextStore';
import { Building2, ChevronDown, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';

const ORGANIZATIONS = [
  { id: 1, name: 'Acme Distribution Network', short_name: 'ACME' },
  { id: 2, name: 'Global Logistics Solutions', short_name: 'GLS' },
  { id: 3, name: 'Metro Supply Chain', short_name: 'METRO' },
];

export function OrganizationSelector() {
  const { organization_id, setContext, organization_name } = useContextStore();
  const [isOpen, setIsOpen] = useState(false);

  React.useEffect(() => {
    if (!organization_id && ORGANIZATIONS.length > 0) {
      setContext({
        organization_id: ORGANIZATIONS[0].id,
        organization_name: ORGANIZATIONS[0].name,
      });
    }
  }, [organization_id, setContext]);

  const selectedOrg = ORGANIZATIONS.find(org => org.id === organization_id) || null;

  const handleSelect = (org: typeof ORGANIZATIONS[0]) => {
    setContext({
      organization_id: org.id,
      organization_name: org.name,
    });
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all border border-transparent hover:border-slate-200 dark:hover:border-slate-700 group"
      >
        <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600 border border-indigo-100 dark:border-indigo-900/30 group-hover:scale-110 transition-transform">
          <Building2 size={18} />
        </div>
        <div className="text-left hidden md:block">
          <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest leading-none mb-0.5">Active Entity</div>
          <div className="text-sm font-black text-slate-900 dark:text-white leading-none flex items-center gap-1">
            {organization_name || 'Select Entity'}
            <ChevronDown size={14} className={cn("text-slate-400 transition-transform", isOpen && "rotate-180")} />
          </div>
        </div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute top-full left-0 mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[1.5rem] shadow-2xl z-50 overflow-hidden"
            >
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
                <div className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Switch Organization</div>
              </div>
              <div className="p-2">
                {ORGANIZATIONS.map((org) => (
                  <button
                    key={org.id}
                    onClick={() => handleSelect(org)}
                    className={cn(
                      "w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-black transition-all group",
                      organization_id === org.id 
                        ? "bg-indigo-50 dark:bg-indigo-950 text-indigo-600" 
                        : "hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center border font-mono text-[10px]",
                        organization_id === org.id 
                          ? "bg-white dark:bg-indigo-900 border-indigo-200" 
                          : "bg-white dark:bg-slate-800 border-slate-200 group-hover:border-slate-300"
                      )}>
                        {org.short_name}
                      </div>
                      <span>{org.name}</span>
                    </div>
                    {organization_id === org.id && <Check size={16} />}
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
