import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { usePermissions } from '../../hooks/usePermissions';
import { Building2, ChevronDown, Check, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../../lib/utils';
import api from '../../lib/axiosInstance';
import { queryClient } from '../../lib/queryClient';
import toast from 'react-hot-toast';

export function ContextSelector() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [fetchedAssignments, setFetchedAssignments] = useState<any[]>([]);
  const { user, setAuth } = useAuthStore();
  const navigate = useNavigate();
  const { hasRole } = usePermissions();
  
  const isSuperAdmin = hasRole('super-admin') || hasRole('super_admin');

  useEffect(() => {
    let mounted = true;
    if (user && !isSuperAdmin) {
      api.get('/assignments').then(res => {
         if (mounted && res.data?.success) {
            setFetchedAssignments(res.data.data || []);
         }
      }).catch(err => {
         console.error('Failed to fetch assignments', err);
      }).finally(() => {
         if (mounted) setIsFetching(false);
      });
    } else {
      setIsFetching(false);
    }
    return () => { mounted = false; };
  }, [user, isSuperAdmin]);

  if (isSuperAdmin) {
    return null;
  }

  const assignments = fetchedAssignments.length > 0 
    ? fetchedAssignments 
    : (user?.active_assignments || []);

  if (assignments.length === 0 && !isFetching) {
    return null;
  }

  let currentAssignableType = 'organization';
  let currentAssignableId = user?.active_context?.organization_id;

  if (user?.active_context?.cash_register_id) {
    currentAssignableType = 'cash_register';
    currentAssignableId = user.active_context.cash_register_id;
  } else if (user?.active_context?.outlet_id) {
    currentAssignableType = 'outlet';
    currentAssignableId = user.active_context.outlet_id;
  } else if (user?.active_context?.warehouse_id) {
    currentAssignableType = 'warehouse';
    currentAssignableId = user.active_context.warehouse_id;
  } else if (user?.active_context?.branch_id) {
    currentAssignableType = 'branch';
    currentAssignableId = user.active_context.branch_id;
  }

  const currentAssignment = assignments.find(a => {
    const aType = a.assignable?.type || a.assignable_type;
    const aId = a.assignable?.id || a.assignable_id;
    return aType === currentAssignableType && aId == currentAssignableId;
  }) || assignments[0];

  const handleSelect = async (assignmentId: number) => {
    if (currentAssignment && currentAssignment.id === assignmentId) {
      setIsOpen(false);
      return;
    }

    setIsLoading(true);
    try {
      const response = await api.post('/switch-context', { assignment_id: assignmentId });
      
      if (response.data && response.data.success) {
        const { user: newUser, token, abilities } = response.data.data;
        
        let extractedAbilities = abilities;
        if (!extractedAbilities && newUser?.active_assignments) {
          const roles = new Set<string>();
          const permissions = new Set<string>();
          newUser.active_assignments.forEach((a: any) => {
            if (a.role) roles.add(a.role);
            if (Array.isArray(a.permissions)) {
              a.permissions.forEach((p: string) => permissions.add(p));
            }
          });
          extractedAbilities = { roles: Array.from(roles), permissions: Array.from(permissions) };
        }

        setAuth(token, newUser, extractedAbilities || { roles: [], permissions: [] });
        toast.success(`Context Switched!`);
        setIsOpen(false);
        queryClient.clear();
      }
    } catch (error: any) {
      console.error('Failed to switch context:', error);
      let errMsg = 'Failed to switch context';
      if (error.response?.data?.message) {
        errMsg = error.response.data.message;
      } else if (error.response?.data?.errors) {
        const errors = error.response.data.errors;
        errMsg = Object.values(errors).flat()[0] as string || errMsg;
      }
      toast.error(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const renderContextName = (assignment: any) => {
    // Determine a display name
    if (assignment.assignable && assignment.assignable.display) {
      return assignment.assignable.display;
    }
    return `${assignment.assignable_type} ${assignment.assignable_id}`;
  };

  const currentName = isFetching ? 'Loading...' : currentAssignment ? renderContextName(currentAssignment) : 'No Active Context';

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={isFetching}
        className={cn(
          "flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all border border-transparent group",
          isFetching 
            ? "opacity-50 cursor-not-allowed" 
            : "hover:bg-slate-100 dark:hover:bg-slate-800 hover:border-slate-200 dark:hover:border-slate-700"
        )}
      >
        <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600 border border-indigo-100 dark:border-indigo-900/30 group-hover:scale-110 transition-transform">
          {isFetching ? <Loader2 size={18} className="animate-spin" /> : <Building2 size={18} />}
        </div>
        <div className="text-left hidden md:block">
          <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest leading-none mb-0.5">Active Context</div>
          <div className="text-sm font-black text-slate-900 dark:text-white leading-none flex items-center gap-1">
            {currentName}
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
                <div className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Available Contexts</div>
              </div>
              <div className="p-2">
                {assignments.map((assignment: any) => (
                  <button
                    key={assignment.id}
                    disabled={isLoading}
                    onClick={() => handleSelect(assignment.id)}
                    className={cn(
                      "w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-black transition-all group",
                      currentAssignment?.id === assignment.id 
                        ? "bg-indigo-50 dark:bg-indigo-950 text-indigo-600" 
                        : "hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white",
                      isLoading && "opacity-50 cursor-not-allowed"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center border font-mono text-[10px]",
                        currentAssignment?.id === assignment.id 
                          ? "bg-white dark:bg-indigo-900 border-indigo-200" 
                          : "bg-white dark:bg-slate-800 border-slate-200 group-hover:border-slate-300"
                      )}>
                        {assignment.assignable?.type 
                          ? assignment.assignable.type.substring(0, 3).toUpperCase() 
                          : assignment.assignable_type 
                            ? assignment.assignable_type.substring(0, 3).toUpperCase() 
                            : 'CTX'}
                      </div>
                      <div className="flex flex-col items-start truncate">
                        <span>{renderContextName(assignment)}</span>
                        {assignment.role && typeof assignment.role === 'string' && (
                            <span className="text-[10px] font-normal text-slate-400 capitalize">{assignment.role}</span>
                        )}
                        {assignment.role && assignment.role.name && (
                            <span className="text-[10px] font-normal text-slate-400 capitalize">{assignment.role.name}</span>
                        )}
                      </div>
                    </div>
                    {isLoading && currentAssignment?.id !== assignment.id ? (
                      null
                    ) : currentAssignment?.id === assignment.id ? (
                      isLoading ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />
                    ) : null}
                  </button>
                ))}
              </div>
              <div className="p-3 border-t border-slate-200 dark:border-slate-800">
              <button
                onClick={() => { setIsOpen(false); navigate('/rbac/assignments'); }}
                className="w-full text-center text-[10px] font-bold uppercase tracking-widest text-primary hover:text-primary-dark transition-colors"
              >
                Manage Assignments
              </button>
            </div>
          </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

