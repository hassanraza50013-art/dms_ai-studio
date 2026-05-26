import React, { useState } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { ShieldCheck, Lock, Search, Filter } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';

interface Permission {
  id: string;
  name: string;
  description: string;
  module: string;
  impact_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

const SYSTEM_PERMISSIONS: Permission[] = [
  { id: 'org_manage', name: 'Organization Lifecycle', description: 'Ability to modify company identity and legal settings.', module: 'Core', impact_level: 'CRITICAL' },
  { id: 'inv_delete', name: 'Atomic Stock Depletion', description: 'Hard removal of products and inventory records.', module: 'Inventory', impact_level: 'HIGH' },
  { id: 'sales_discount', name: 'Discretionary Discounting', description: 'Applying manual price reductions during invoicing.', module: 'Sales', impact_level: 'MEDIUM' },
  { id: 'rbac_edit', name: 'Policy Orchestration', description: 'Modifying security roles and permission matrix.', module: 'RBAC', impact_level: 'CRITICAL' },
  { id: 'fin_ledger_view', name: 'Financial Transparency', description: 'Access to general ledger and trial balance reports.', module: 'Finance', impact_level: 'HIGH' },
];

export default function PermissionsPage() {
  const [searchQuery, setSearchQuery] = useState('');

  const columns: ColumnDef<Permission>[] = [
    {
      accessorKey: 'id',
      header: 'Identifier',
      cell: ({ row }) => (
        <code className="text-[10px] font-mono font-black text-slate-500 bg-slate-50 dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700">
          {row.original.id}
        </code>
      ),
    },
    {
      accessorKey: 'name',
      header: 'System Operation',
      cell: ({ row }) => (
        <div className="space-y-0.5">
          <div className="text-sm font-bold text-slate-900 dark:text-white">{row.original.name}</div>
          <p className="text-[10px] font-medium text-slate-400 max-w-[250px] leading-tight">{row.original.description}</p>
        </div>
      ),
    },
    {
      accessorKey: 'module',
      header: 'Functional Domain',
      cell: ({ row }) => (
        <div className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-bold text-[10px] uppercase text-slate-500 tracking-wider inline-block">
          {row.original.module}
        </div>
      ),
    },
    {
      accessorKey: 'impact_level',
      header: 'Security Risk',
      cell: ({ row }) => {
        const colors = {
          LOW: 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950 dark:text-emerald-400 dark:border-emerald-900/30',
          MEDIUM: 'bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-950 dark:text-blue-400 dark:border-blue-900/30',
          HIGH: 'bg-orange-50 text-orange-600 border-orange-100 dark:bg-orange-950 dark:text-orange-400 dark:border-orange-900/30',
          CRITICAL: 'bg-red-50 text-red-600 border-red-100 dark:bg-red-950 dark:text-red-400 dark:border-red-900/30',
        };
        return (
          <div className={`px-2 py-0.5 rounded border text-[10px] font-black uppercase tracking-tighter inline-flex items-center gap-1 ${colors[row.original.impact_level]}`}>
            <Lock size={10} /> {row.original.impact_level}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Permission Catalog" 
        description="Reference guide for all system-level operation identifiers used in the RBAC matrix."
        breadcrumbs={[
          { label: 'RBAC Control', href: '/rbac' },
          { label: 'Permissions' }
        ]}
      />

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search operations..." 
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-4 p-2 px-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
          <ShieldCheck size={18} className="text-secondary" />
          <div className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest">
            Total System Entry Points: {SYSTEM_PERMISSIONS.length}
          </div>
        </div>
      </div>

      <DataTable 
        columns={columns} 
        data={SYSTEM_PERMISSIONS} 
      />
    </div>
  );
}
