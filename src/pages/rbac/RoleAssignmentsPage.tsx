import React, { useState } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { RoleAssignmentForm } from '../../components/modules/rbac/RoleAssignmentForm';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Plus, UserCheck, Shield, Building2 } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';

interface RoleAssignment {
  id: number;
  user_name: string;
  role_name: string;
  branch_name: string;
  assigned_at: string;
}

const DUMMY_ASSIGNMENTS: RoleAssignment[] = [
  { id: 1, user_name: 'Ahmed Khan', role_name: 'Super Admin', branch_name: 'All Branches', assigned_at: '2024-01-15' },
  { id: 2, user_name: 'Sarah Bilal', role_name: 'Inventory Manager', branch_name: 'Karachi HQ', assigned_at: '2024-02-10' },
  { id: 3, user_name: 'Zia Ahmed', role_name: 'Sales Executive', branch_name: 'Islamabad Branch', assigned_at: '2024-03-05' },
];

const DUMMY_USERS = [
  { id: '1', name: 'Ahmed Khan' },
  { id: '2', name: 'Sarah Bilal' },
  { id: '3', name: 'Zia Ahmed' },
];

const DUMMY_ROLES = [
  { id: '1', name: 'Super Admin' },
  { id: '2', name: 'Inventory Manager' },
  { id: '3', name: 'Sales Executive' },
];

const DUMMY_BRANCHES = [
  { id: '0', name: 'All Branches' },
  { id: '1', name: 'Karachi HQ' },
  { id: '2', name: 'Islamabad Branch' },
];

export default function RoleAssignmentsPage() {
  const [assignments, setAssignments] = useState<RoleAssignment[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<RoleAssignment | undefined>(undefined);

  const fetchDependencies = async () => {
    try {
      const [uRes, rRes, bRes, oRes] = await Promise.all([
        api.get('/users'),
        api.get('/rbac/roles'),
        api.get('/branches'),
        api.get('/organizations')
      ]);
      setUsers(uRes.data.data || uRes.data);
      setRoles(rRes.data.data || rRes.data);
      setBranches(bRes.data.data || bRes.data);
      setOrganizations(oRes.data.data || oRes.data);
    } catch(e) {
      console.error('Failed to fetch dependencies', e);
    }
  };

  const fetchAssignments = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/assignments');
      const data = response.data.data || response.data;
      const formatted = data.map((item: any) => ({
        id: item.id,
        user_name: item.user?.name || 'Unknown User',
        role_name: item.role?.name || item.role || 'Unknown Role',
        branch_name: item.assignable?.display || `${item.assignable?.type || item.assignable_type} ${item.assignable?.id || item.assignable_id}` || 'Unknown Context',
        assigned_at: item.started_at ? item.started_at.split('T')[0] : 'N/A'
      }));
      setAssignments(formatted);
    } catch (error) {
      console.error('Failed to fetch assignments:', error);
      toast.error('Failed to load assignments');
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    fetchDependencies();
    fetchAssignments();
  }, []);

  const handleCreate = () => {
    setSelectedAssignment(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (assignment: RoleAssignment) => {
    setSelectedAssignment(assignment);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (assignment: RoleAssignment) => {
    setSelectedAssignment(assignment);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedAssignment) return;
    try {
      await api.delete(`/assignments/${selectedAssignment.id}`);
      toast.success('Assignment revoked successfully');
      fetchAssignments();
    } catch (error) {
      console.error('Delete assignment failed:', error);
      toast.error('Failed to revoke assignment');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const handleFormSubmit = async (data: any) => {
    try {
      if (selectedAssignment) {
        await api.put(`/assignments/${selectedAssignment.id}`, data);
        toast.success('Assignment updated');
      } else {
        await api.post('/assignments', data);
        toast.success('Privilege assigned');
      }
      fetchAssignments();
      setIsFormOpen(false);
    } catch (error) {
       
       toast.error('Failed to save assignment');
    }
  };

  const columns: ColumnDef<RoleAssignment>[] = [
    {
      accessorKey: 'user_name',
      header: 'Assigned Principal',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-500 border border-slate-200 dark:border-slate-800 font-bold uppercase tracking-widest text-xs">
            {(row.original.user_name || '').split(' ').map((n: string) => n.charAt(0)).join('')}
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-white leading-tight">{row.original.user_name}</div>
            <div className="text-[10px] font-bold text-slate-400 mt-0.5 uppercase tracking-tighter">Identity Validated</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'role_name',
      header: 'Assigned Role',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Shield size={14} className="text-secondary" />
          <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{row.original.role_name}</span>
        </div>
      ),
    },
    {
      accessorKey: 'branch_name',
      header: 'Operational Scope',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Building2 size={14} className="text-slate-400" />
          <span className="text-xs font-semibold text-slate-500">{row.original.branch_name}</span>
        </div>
      ),
    },
    {
      accessorKey: 'assigned_at',
      header: 'Assignment Date',
      cell: ({ row }) => <span className="font-mono text-xs text-slate-400">{row.original.assigned_at}</span>,
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <button 
            onClick={() => handleEdit(row.original)}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-primary rounded-lg transition-all"
          >
            <Edit2 size={16} />
          </button>
          <button 
            onClick={() => handleDeleteTrigger(row.original)}
            className="p-1.5 hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-400 hover:text-danger rounded-lg transition-all"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Role Assignments" 
        description="Bind security roles to specific users and restrict their influence to selected business branches."
        breadcrumbs={[
          { label: 'RBAC Control', href: '/rbac' },
          { label: 'Assignments' }
        ]}
        actions={
          <button 
            onClick={handleCreate}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:scale-105 active:scale-95 transition-all"
          >
            <Plus size={18} /> New Assignment
          </button>
        }
      />

      <DataTable 
        columns={columns} 
        data={assignments} 
      />

      <RoleAssignmentForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedAssignment ? {
          user_id: users.find(u => u.name === selectedAssignment.user_name)?.id?.toString(),
          role_id: roles.find(r => r.name === selectedAssignment.role_name)?.id?.toString(),
          assignable_type: 'branch', // Assuming backend originally served branches as context for dummy
          assignable_id: branches.find(b => b.name === selectedAssignment.branch_name)?.id?.toString() || '',
        } : undefined}
        onSubmit={handleFormSubmit}
        users={users}
        roles={roles}
        branches={branches}
        organizations={organizations}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Revoke Permission Assignment?"
        message={`Are you sure you want to remove the privilege assignment for '${selectedAssignment?.user_name}'? They will lose all associated privileges.`}
      />
    </div>
  );
}
