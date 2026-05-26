import React, { useState } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { RoleForm } from '../../components/modules/rbac/RoleForm';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Plus, Shield, Users, Lock, Key, ShieldCheck, Activity } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';

interface Role {
  id: number;
  name: string;
  description: string;
  permissions_count: number;
  users_count: number;
  is_active: boolean;
  permissions?: string[];
}

const DUMMY_ROLES: Role[] = [
  { id: 1, name: 'Super Admin', description: 'Full system access across all modules and branches.', permissions_count: 145, users_count: 2, is_active: true, permissions: ['inv_view', 'inv_create', 'inv_delete', 'sales_read', 'sales_write', 'core_org', 'rbac_users'] },
  { id: 2, name: 'Inventory Manager', description: 'Handles product catalog, stock reconciliations and transfers.', permissions_count: 32, users_count: 5, is_active: true, permissions: ['inv_view', 'inv_create', 'inv_delete'] },
  { id: 3, name: 'Sales Associate', description: 'Restricted to invoicing and customer management.', permissions_count: 12, users_count: 18, is_active: true, permissions: ['sales_read', 'sales_write'] },
  { id: 4, name: 'Branch Admin', description: 'Localized administrative privileges for a specific branch.', permissions_count: 24, users_count: 8, is_active: true, permissions: ['core_org', 'rbac_users'] },
];

const AVAILABLE_PERMISSIONS = [
  { id: 'inv_view', name: 'View Inventory', module: 'Inventory' },
  { id: 'inv_create', name: 'Create Products', module: 'Inventory' },
  { id: 'inv_delete', name: 'Delete Products', module: 'Inventory' },
  { id: 'sales_read', name: 'View Invoices', module: 'Sales' },
  { id: 'sales_write', name: 'Generate Invoices', module: 'Sales' },
  { id: 'core_org', name: 'Manage Org', module: 'Core' },
  { id: 'rbac_users', name: 'Manage Users', module: 'RBAC' },
];

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>(DUMMY_ROLES);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | undefined>(undefined);

  const handleCreate = () => {
    setSelectedRole(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (role: Role) => {
    setSelectedRole(role);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (role: Role) => {
    setSelectedRole(role);
    setIsDeleteOpen(true);
  };

  const confirmDelete = () => {
    setRoles(prev => prev.filter(r => r.id !== selectedRole?.id));
    toast.success('Security role decommissioned');
    setIsDeleteOpen(false);
  };

  const handleFormSubmit = (data: any) => {
    if (selectedRole) {
      setRoles(prev => prev.map(r => r.id === selectedRole.id ? { ...r, ...data, permissions_count: data.permissions.length } : r));
      toast.success('Role privileges synchronized');
    } else {
      const newRole = {
        ...data,
        id: Math.max(0, ...roles.map(r => r.id)) + 1,
        users_count: 0,
        permissions_count: data.permissions.length
      };
      setRoles(prev => [newRole, ...prev]);
      toast.success('New security role defined');
    }
    setIsFormOpen(false);
  };

  const columns: ColumnDef<Role>[] = [
    {
      accessorKey: 'name',
      header: 'Security Construct',
      cell: ({ row }) => (
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600 border border-indigo-100 dark:border-indigo-900/30 shadow-sm group-hover:scale-110 transition-transform">
            <Shield size={24} />
          </div>
          <div>
            <div className="font-black text-slate-900 dark:text-white leading-tight text-lg tracking-tight">{row.original.name}</div>
            <p className="text-[11px] font-bold text-slate-400 max-w-[250px] truncate mt-0.5 uppercase tracking-wide">{row.original.description}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'stats',
      header: 'Scope Context',
      cell: ({ row }) => (
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1 leading-none">Access Points</span>
            <div className="flex items-center gap-2 font-mono text-sm font-black text-slate-700 dark:text-slate-300">
              <Key size={12} className="text-primary" /> {row.original.permissions_count}
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1 leading-none">Force Strength</span>
            <div className="flex items-center gap-2 font-mono text-sm font-black text-slate-700 dark:text-slate-300">
              <Users size={12} className="text-primary" /> {row.original.users_count}
            </div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'is_active',
      header: 'Integrity',
      cell: ({ row }) => (
        <div className="flex items-center gap-2 px-3 py-1 bg-slate-50 dark:bg-slate-800 w-fit rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm">
           <div className={cn("w-2 h-2 rounded-full", row.original.is_active ? "bg-emerald-500 shadow-emerald-500/50 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-rose-500")} />
           <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{row.original.is_active ? 'Locked' : 'Revoked'}</span>
        </div>
      ),
    },
    {
      id: 'actions',
      header: 'Control',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <button 
            onClick={() => handleEdit(row.original)}
            className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-primary rounded-xl transition-all shadow-sm"
          >
            <Edit2 size={18} />
          </button>
          <button 
            onClick={() => handleDeleteTrigger(row.original)}
            className="p-2.5 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-400 hover:text-rose-600 rounded-xl transition-all shadow-sm"
          >
            <Trash2 size={18} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Security Matrix" 
        description="Craft granular security constructs by grouping permissions into logical roles for your workforce."
        breadcrumbs={[
          { label: 'RBAC Control', href: '/rbac' },
          { label: 'Roles' }
        ]}
        actions={
          <button 
            onClick={handleCreate}
            className="flex items-center gap-3 px-6 py-3 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-[1.25rem] text-sm font-black shadow-2xl shadow-slate-900/20 hover:scale-105 active:scale-95 transition-all"
          >
            <Plus size={20} /> Define New Protocol
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Active Constructs', val: '14', icon: ShieldCheck, color: 'text-emerald-500' },
          { label: 'Global Permissions', val: '412', icon: Key, color: 'text-blue-500' },
          { label: 'Network Users', val: '840', icon: Users, color: 'text-purple-500' },
          { label: 'Auth Success Rate', val: '99.8%', icon: Activity, color: 'text-amber-500' },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm relative group overflow-hidden"
          >
             <div className="flex items-center justify-between mb-4">
                <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center bg-slate-50 dark:bg-slate-800", stat.color)}>
                  <stat.icon size={24} />
                </div>
                <div className="text-[10px] font-black text-emerald-500 uppercase tracking-widest bg-emerald-50 px-2 py-0.5 rounded-full shadow-sm">Verified</div>
             </div>
             <div className="text-3xl font-black font-mono leading-none mb-1 tracking-tighter">{stat.val}</div>
             <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest leading-none">{stat.label}</div>
             <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-slate-50 dark:bg-white/5 rounded-full blur-xl group-hover:scale-150 transition-transform" />
          </motion.div>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden pb-4">
        <DataTable 
          columns={columns} 
          data={roles} 
        />
      </div>

      <RoleForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedRole}
        onSubmit={handleFormSubmit}
        availablePermissions={AVAILABLE_PERMISSIONS}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Revoke Global Role?"
        message={`Warning: removing '${selectedRole?.name}' will immediately revoke access for ${selectedRole?.users_count} users currenty assigned. This action is terminal.`}
      />
    </div>
  );
}
