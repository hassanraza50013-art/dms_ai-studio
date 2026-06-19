import { useAuthStore } from '../store/authStore';
import { MODULE_REGISTRY } from '../lib/moduleRegistry';
import { ModuleInfo } from '../types';

export function usePermissions() {
  const abilities = useAuthStore((s) => s.abilities);
  const user = useAuthStore((s) => s.user);

  let activeRoles = abilities?.roles || [];
  let activePermissions = abilities?.permissions || [];

  if (user?.active_assignments) {
    const rSet = new Set<string>(activeRoles);
    const pSet = new Set<string>(activePermissions);
    user.active_assignments.forEach((a: any) => {
      if (a.role) rSet.add(a.role);
      if (Array.isArray(a.permissions)) {
        a.permissions.forEach((p: string) => pSet.add(p));
      }
    });
    activeRoles = Array.from(rSet);
    activePermissions = Array.from(pSet);
  }

  // Hardcode for Super Admin system root users if assignments are empty
  if (user?.email === 'naveed@gmail.com' || user?.email === 'umair@gmail.com') {
    activeRoles.push('super-admin');
  }

  const can = (permission: string): boolean => {
    // Admin role usually has all permissions
    if (activeRoles.includes('admin') || activeRoles.includes('super_admin') || activeRoles.includes('super-admin')) return true;
    return activePermissions.includes(permission);
  };

  const cannot = (permission: string): boolean => !can(permission);

  const canAny = (permissions: string[]): boolean =>
    permissions.some((p) => can(p));

  const canAll = (permissions: string[]): boolean =>
    permissions.every((p) => can(p));

  const hasRole = (role: string): boolean =>
    activeRoles.includes(role);

  const getAccessibleModules = (): ModuleInfo[] => {
    return Object.values(MODULE_REGISTRY)
      .filter((module) => {
        if (module.id === 'dashboard') return true; // Dashboard is always accessible if logged in
        return canAny(module.requiredPermissions);
      })
      .sort((a, b) => a.order - b.order);
  };

  return { can, cannot, canAny, canAll, hasRole, getAccessibleModules };
}
