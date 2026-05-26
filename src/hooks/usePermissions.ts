import { useAuthStore } from '../store/authStore';
import { MODULE_REGISTRY } from '../lib/moduleRegistry';
import { ModuleInfo } from '../types';

export function usePermissions() {
  const abilities = useAuthStore((s) => s.abilities);

  const can = (permission: string): boolean => {
    if (!abilities?.permissions) return false;
    // Admin role usually has all permissions
    if (abilities.roles.includes('admin') || abilities.roles.includes('super_admin')) return true;
    return abilities.permissions.includes(permission);
  };

  const cannot = (permission: string): boolean => !can(permission);

  const canAny = (permissions: string[]): boolean =>
    permissions.some((p) => can(p));

  const canAll = (permissions: string[]): boolean =>
    permissions.every((p) => can(p));

  const hasRole = (role: string): boolean =>
    abilities?.roles?.includes(role) ?? false;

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
