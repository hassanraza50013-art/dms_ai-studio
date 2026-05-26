import React from 'react';
import { usePermissions } from '../../hooks/usePermissions';

interface CanProps {
  permission: string | string[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
  all?: boolean; // canAll instead of canAny
}

export function Can({ permission, children, fallback = null, all = false }: CanProps) {
  const { can, canAny, canAll } = usePermissions();

  const hasPermission = Array.isArray(permission)
    ? all ? canAll(permission) : canAny(permission)
    : can(permission);

  return hasPermission ? <>{children}</> : <>{fallback}</>;
}
