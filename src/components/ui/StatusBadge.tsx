import React from 'react';
import { clsx } from 'clsx';

interface StatusBadgeProps {
  status: 'active' | 'inactive' | 'pending' | 'success' | 'danger' | 'warning' | 'info' | boolean;
  label?: string;
}

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const isEnabled = typeof status === 'boolean' ? status : status === 'active' || status === 'success';
  
  let colorClass = '';
  let displayLabel = label;

  if (typeof status === 'boolean') {
    colorClass = status ? 'bg-success/10 text-success border-success/20' : 'bg-danger/10 text-danger border-danger/20';
    displayLabel = displayLabel || (status ? 'Active' : 'Inactive');
  } else {
    switch (status) {
      case 'active':
      case 'success':
        colorClass = 'bg-success/10 text-success border-success/20';
        displayLabel = displayLabel || (status === 'active' ? 'Active' : 'Success');
        break;
      case 'inactive':
      case 'danger':
        colorClass = 'bg-danger/10 text-danger border-danger/20';
        displayLabel = displayLabel || (status === 'inactive' ? 'Inactive' : 'Danger');
        break;
      case 'warning':
        colorClass = 'bg-warning/10 text-warning border-warning/20';
        displayLabel = displayLabel || 'Warning';
        break;
      case 'pending':
      case 'info':
        colorClass = 'bg-info/10 text-info border-info/20';
        displayLabel = displayLabel || (status === 'pending' ? 'Pending' : 'Info');
        break;
    }
  }

  return (
    <span className={clsx(
      "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border",
      colorClass
    )}>
      {displayLabel}
    </span>
  );
}
