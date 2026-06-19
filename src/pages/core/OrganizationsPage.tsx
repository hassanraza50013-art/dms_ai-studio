import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { OrganizationForm } from '../../components/modules/core/OrganizationForm';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { ImportWizard } from '../../components/shared/ImportWizard';
import { Edit2, Trash2, Plus, Globe, Building2, LayoutGrid, Settings2, Download, Upload, Search, Filter } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { useCoreStore, Organization } from '../../store/coreStore';

export default function OrganizationsPage() {
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<Organization | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRows, setSelectedRows] = useState<Organization[]>([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);
  const navigate = useNavigate();

  const fetchOrganizations = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/organizations');
      setOrgs(response.data.data || response.data);
    } catch (error) {
      console.error('Failed to fetch orgs', error);
      toast.error('Failed to load organizations');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const orgTemplateCsv = 'data:text/csv;charset=utf-8,Name,Short_Name,Registration_No,Website,Status\nTest Organization,TEST,REG-123,https://test.com,Active';

  const handleExport = () => {
    const csvContent = [
      ['Name', 'Short Name', 'Registration No', 'Website', 'Branches Count', 'Status'].join(','),
      ...orgs.map(o => [
        `"${o.name}"`,
        `"${o.short_name}"`,
        o.registration_number,
        o.website,
        o.branches_count,
        o.is_active ? 'Active' : 'Inactive'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `organizations_export_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Organizations exported successfully');
  };

  const confirmBulkDelete = async () => {
    try {
      await Promise.all(selectedRows.map(r => api.delete(`/organizations/${r.id}`)));
      toast.success(`${selectedRows.length} organizations deregistered`);
      fetchOrganizations();
    } catch (error) {
      console.error('Bulk deregister failed:', error);
      toast.error('Some organizations might not have been deregistered');
    } finally {
      setSelectedRows([]);
      setIsBulkDeleteOpen(false);
    }
  };

  const handleImport = async (data: any[]) => {
    try {
      for (const item of data) {
         await api.post('/organizations', {
            name: item.name || item.Name,
            short_name: item.short_name || item.Short_Name,
            registration_number: item.registration_number || item.Registration_No,
            website: item.website || item.Website,
            is_active: item.Status !== 'Inactive' && item.is_active !== false
         });
      }
      toast.success('Organizations imported successfully');
      fetchOrganizations();
    } catch(err) {
      toast.error('Failed to import some organizations');
    }
    setIsImportOpen(false);
  };

  const handleCreate = () => {
    setSelectedOrg(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (org: Organization) => {
    setSelectedOrg(org);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (org: Organization) => {
    setSelectedOrg(org);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedOrg) return;
    try {
      await api.delete(`/organizations/${selectedOrg.id}`);
      toast.success('Organization removed');
      fetchOrganizations();
    } catch (error) {
      console.error('Delete organization failed:', error);
      toast.error('Failed to remove organization');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const handleFormSubmit = async (data: any) => {
    try {
      if (selectedOrg) {
        await api.put(`/organizations/${selectedOrg.id}`, data);
        toast.success('Organization details updated');
      } else {
        await api.post('/organizations', data);
        toast.success('Organization registered');
      }
      fetchOrganizations();
      setIsFormOpen(false);
    } catch (error) {
      
      toast.error('Failed to save organization');
    }
  };

  const columns: ColumnDef<Organization>[] = [
    {
      accessorKey: 'name',
      header: 'Organization Entity',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950 shadow-sm flex items-center justify-center text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900">
            <Building2 size={22} />
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-white leading-tight">{row.original.name}</div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-0.5">{row.original.short_name} • ID: {row.original.id}</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'registration_number',
      header: 'Registration',
      cell: ({ row }) => (
        <code className="text-[11px] font-mono font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
          {row.original.registration_number}
        </code>
      ),
    },
    {
      accessorKey: 'website',
      header: 'Portal',
      cell: ({ row }) => (
        row.original.website ? (
          <a 
            href={row.original.website} 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
          >
            <Globe size={12} /> Visit Site
          </a>
        ) : <span className="text-slate-400">—</span>
      ),
    },
    {
      accessorKey: 'branches_count',
      header: 'Scale',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <div className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-mono font-bold text-xs">
            {row.original.branches_count}
          </div>
          <span className="text-[10px] font-bold text-slate-400 uppercase">Branches</span>
        </div>
      ),
    },
    {
      accessorKey: 'is_active',
      header: 'Status',
      cell: ({ row }) => <StatusBadge status={row.original.is_active} />,
    },
    {
      id: 'actions',
      header: 'Operations',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <button 
            title="Configure Branches"
            onClick={() => navigate(`/core/branches?org=${row.original.id}`)}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-indigo-500 rounded-lg transition-all"
          >
            <LayoutGrid size={16} />
          </button>
          <button 
            title="Settings"
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg transition-all"
          >
            <Settings2 size={16} />
          </button>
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

  const filteredOrgs = orgs.filter(o => {
    return o.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
           o.short_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           o.registration_number.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Business Entities" 
        description="Configure your multi-tenant organization structure and corporate profiles."
        breadcrumbs={[
          { label: 'Core System', href: '/core' },
          { label: 'Organizations' }
        ]}
        actions={
          <div className="flex items-center gap-3">
            <button onClick={handleExport} className="hidden sm:flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm">
              <Download size={16} className="text-indigo-600 dark:text-indigo-400" /> Export List
            </button>
            <button 
              onClick={() => setIsImportOpen(true)}
              className="hidden sm:flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm"
            >
              <Upload size={16} className="text-indigo-600 dark:text-indigo-400" /> Mass Import
            </button>
            <button 
              onClick={handleCreate}
              className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl text-sm font-black shadow-lg shadow-indigo-200 dark:shadow-none hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all"
            >
              <Plus size={18} /> Register Entity
            </button>
          </div>
        }
      />

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
        <div className="relative w-full sm:max-w-md group flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search Entities..." 
              className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-transparent focus:border-slate-200 dark:focus:border-slate-800 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-600/5 text-sm font-medium transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden pb-4">
        <DataTable 
          columns={columns} 
          data={filteredOrgs}
          enableSelection
          onSelectionChange={setSelectedRows}
          bulkActions={
            <button 
              onClick={() => setIsBulkDeleteOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40 border border-red-200 dark:border-red-900/50 rounded-xl text-xs font-bold transition-all"
            >
              <Trash2 size={14} />
              Delete Selected ({selectedRows.length})
            </button>
          } 
        />
      </div>

      <OrganizationForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedOrg}
        onSubmit={handleFormSubmit}
      />

      <ImportWizard 
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        title="Organizations"
        onImport={handleImport}
        templateUrl={orgTemplateCsv}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Deregister Organization?"
        message={`Are you sure you want to remove '${selectedOrg?.name}'? All branches and warehouses associated with this entity will be restricted.`}
        confirmText="Deregister"
        variant="danger"
      />

      <ConfirmModal 
        isOpen={isBulkDeleteOpen}
        onClose={() => setIsBulkDeleteOpen(false)}
        onConfirm={confirmBulkDelete}
        title="Deregister Multiple Entities"
        message={`Are you sure you want to remove ${selectedRows.length} selected organizations? Associated locations will become inactive.`}
        confirmText="Delete Selected"
        variant="danger"
      />
    </div>
  );
}
