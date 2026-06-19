import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { UserForm } from '../../components/modules/rbac/UserForm';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Plus, Shield, User, Mail, Building, Clock, ShieldCheck, UserPlus, Key, Eye } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';
import { cn } from '../../lib/utils';
import { motion } from 'motion/react';

interface SystemUser {
  id: number;
  name: string;
  email: string;
  role_id: string;
  role_name: string;
  branch_id: string;
  branch_name: string;
  last_login: string;
  is_active: boolean;
}

export default function UsersPage() {
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [selectedUser, setSelectedUser] = useState<SystemUser | undefined>(undefined);
  const [selectedRows, setSelectedRows] = useState<SystemUser[]>([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  const fetchDependencies = async () => {
    try {
      const [roleRes, branchRes] = await Promise.all([
        api.get('/rbac/roles'),
        api.get('/branches')
      ]);
      setRoles(roleRes.data.data || roleRes.data);
      setBranches(branchRes.data.data || branchRes.data);
    } catch(e) {
      console.error('Failed to fetch user dependencies');
    }
  };

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/users');
      setUsers(response.data.data || response.data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      toast.error('Failed to load users');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDependencies();
    fetchUsers();
  }, []);

  const confirmBulkDelete = async () => {
    try {
      await Promise.all(selectedRows.map(r => api.delete(`/users/${r.id}`)));
      toast.success(`${selectedRows.length} users removed`);
      fetchUsers();
    } catch (error) {
       console.error('Bulk delete failed:', error);
       toast.error('Some users might not have been removed');
    } finally {
      setSelectedRows([]);
      setIsBulkDeleteOpen(false);
    }
  };

  const handleCreate = () => {
    setSelectedUser(undefined);
    setIsReadOnly(false);
    setIsFormOpen(true);
  };

  const handleEdit = (user: SystemUser) => {
    setSelectedUser(user);
    setIsReadOnly(false);
    setIsFormOpen(true);
  };

  const handleView = (user: SystemUser) => {
    setSelectedUser(user);
    setIsReadOnly(true);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (user: SystemUser) => {
    setSelectedUser(user);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedUser) return;
    try {
      await api.delete(`/users/${selectedUser.id}`);
      toast.success('User account removed');
      fetchUsers();
    } catch (error) {
       console.error('Delete user failed:', error);
       toast.error('Failed to remove user account');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const handleFormSubmit = async (data: any) => {
    try {
      if (selectedUser) {
        await api.put(`/users/${selectedUser.id}`, data);
        toast.success('User profile updated');
      } else {
        await api.post('/users', data);
        toast.success('User provisioned successfully');
      }
      fetchUsers();
      setIsFormOpen(false);
    } catch (error) {
       
       toast.error('Failed to save user');
    }
  };

  const columns: ColumnDef<SystemUser>[] = [
    {
      accessorKey: 'name',
      header: 'Identity Profile',
      cell: ({ row }) => (
        <div className="flex items-center gap-4 group">
          <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-all border border-slate-100 dark:border-slate-700 shadow-sm font-black text-xl overflow-hidden">
            {row.original.name.charAt(0)}
          </div>
          <div>
            <div className="font-black text-slate-900 dark:text-white leading-tight text-lg tracking-tight group-hover:text-primary transition-colors">{row.original.name}</div>
            <div className="flex items-center gap-2 text-[10px] text-slate-400 font-black uppercase mt-1 tracking-widest leading-none">
              <Mail size={10} className="text-primary" /> {row.original.email}
            </div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'role_name',
      header: 'Authorized Protocol',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <div className="px-3 py-1 bg-primary/5 text-primary rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 border border-primary/10 shadow-sm shadow-primary/5">
            <Shield size={12} /> {row.original.role_name}
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'branch_name',
      header: 'Deployment Sector',
      cell: ({ row }) => (
        <div className="flex flex-col">
          <div className="flex items-center gap-2 text-sm font-black text-slate-700 dark:text-slate-300 tracking-tight leading-none">
            {row.original.branch_name}
          </div>
          <span className="text-[9px] font-black uppercase text-slate-400 mt-1 tracking-widest leading-none">PRIMARY ASSIGNMENT</span>
        </div>
      ),
    },
    {
      accessorKey: 'last_login',
      header: 'Session Telemetry',
      cell: ({ row }) => (
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 text-xs text-slate-500 font-black uppercase tracking-widest">
            <Clock size={12} className="text-primary" /> {row.original.last_login}
          </div>
          <div className="w-24 h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div className="w-3/4 h-full bg-emerald-500/50" />
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'is_active',
      header: 'Auth Integrity',
      cell: ({ row }) => (
        <div className="flex items-center gap-2 px-3 py-1 bg-slate-50 dark:bg-slate-800 w-fit rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm">
           <div className={cn("w-2 h-2 rounded-full", row.original.is_active ? "bg-emerald-500 shadow-emerald-500/50 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-rose-500")} />
           <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{row.original.is_active ? 'Online' : 'Revoked'}</span>
        </div>
      ),
    },
    {
      id: 'actions',
      header: 'Control',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <button 
            title="Inspect"
            onClick={() => handleView(row.original)}
            className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-primary rounded-xl transition-all shadow-sm group"
          >
            <Eye size={18} className="group-hover:scale-110 transition-transform" />
          </button>
          <button 
            onClick={() => handleEdit(row.original)}
            className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-primary rounded-xl transition-all shadow-sm group"
          >
            <Edit2 size={18} className="group-hover:scale-110 transition-transform" />
          </button>
          <button 
            onClick={() => handleDeleteTrigger(row.original)}
            className="p-2.5 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-400 hover:text-rose-600 rounded-xl transition-all shadow-sm group"
          >
            <Trash2 size={18} className="group-hover:scale-110 transition-transform" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Personnel Matrix" 
        description="Monitor system identity lifecycle, manage authorized protocols, and track multi-sector staff deployment."
        breadcrumbs={[
          { label: 'Access Control', href: '/rbac' },
          { label: 'Users' }
        ]}
        actions={
          <button 
            onClick={handleCreate}
            className="flex items-center gap-3 px-6 py-3 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-2xl text-sm font-black shadow-2xl shadow-slate-900/20 hover:scale-105 active:scale-95 transition-all"
          >
            <Plus size={20} /> Provision Identity
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Network Users', val: '842', icon: UserPlus, color: 'text-blue-500' },
          { label: 'Active Sessions', val: '124', icon: ShieldCheck, color: 'text-emerald-500' },
          { label: 'Global Keys', val: '3,102', icon: Key, color: 'text-purple-500' },
          { label: 'Session Integrity', val: '99.9%', icon: Shield, color: 'text-amber-500' },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm relative group overflow-hidden"
          >
             <div className="flex items-center justify-between mb-4">
                <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center bg-slate-50 dark:bg-slate-800 transition-transform group-hover:scale-110", stat.color)}>
                  <stat.icon size={24} />
                </div>
                <div className="text-[10px] font-black text-emerald-500 uppercase tracking-widest bg-emerald-50 px-2 py-0.5 rounded-full shadow-sm">Protected</div>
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
          data={users} 
          enableSelection
          onSelectionChange={setSelectedRows}
          bulkActions={
            <button 
              onClick={() => setIsBulkDeleteOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40 border border-red-200 dark:border-red-900/50 rounded-xl text-xs font-bold transition-all"
            >
              <Trash2 size={14} />
              Revoke Selected ({selectedRows.length})
            </button>
          }
        />
      </div>

      <UserForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedUser}
        onSubmit={handleFormSubmit}
        roles={roles}
        branches={branches}
        isReadOnly={isReadOnly}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Revoke System Access?"
        message={`Are you sure you want to remove '${selectedUser?.name}'? This will permanently disable their account and audit trails will be archived.`}
        confirmText="Revoke Access"
        variant="danger"
      />

      <ConfirmModal 
        isOpen={isBulkDeleteOpen}
        onClose={() => setIsBulkDeleteOpen(false)}
        onConfirm={confirmBulkDelete}
        title="Revoke Multiple Accounts"
        message={`Are you sure you want to completely revoke access for ${selectedRows.length} users? They will immediately be logged out of active sessions.`}
        confirmText="Revoke Selected Data"
        variant="danger"
      />
    </div>
  );
}
