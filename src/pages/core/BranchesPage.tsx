import React, { useState, useMemo } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { BranchForm } from '../../components/modules/core/BranchForm';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { ImportWizard } from '../../components/shared/ImportWizard';
import { Edit2, Trash2, Plus, Phone, MapPin, Building, Warehouse, Download, Upload, Search, Filter } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';
import { useCoreStore, Branch } from '../../store/coreStore';

export default function BranchesPage() {
  const [searchParams] = useSearchParams();
  const orgFilterParam = searchParams.get('org');
  
  const { organizations: DUMMY_ORGS, branches, setBranches, addBranch, updateBranch, deleteBranch } = useCoreStore();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<Branch | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');
  const [orgFilter, setOrgFilter] = useState<string[]>(orgFilterParam ? [orgFilterParam] : []);
  const [selectedRows, setSelectedRows] = useState<Branch[]>([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  const branchTemplateCsv = 'data:text/csv;charset=utf-8,Name,Code,Organization_ID,Contact_No,Address,Status\nTest Branch,TB-01,1,+1234567,123 Main St,Active';

  const handleExport = () => {
    const csvContent = [
      ['Name', 'Code', 'Organization', 'Contact No', 'Address', 'Status'].join(','),
      ...branches.map(b => [
        `"${b.name}"`,
        `"${b.code}"`,
        `"${b.organization_name}"`,
        b.contact_number,
        `"${b.address}"`,
        b.is_active ? 'Active' : 'Inactive'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `branches_export_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Branches exported successfully');
  };

  const confirmBulkDelete = () => {
    const idsToDelete = selectedRows.map(r => r.id);
    setBranches(branches.filter(b => !idsToDelete.includes(b.id)));
    toast.success(`${selectedRows.length} branches removed`);
    setSelectedRows([]);
    setIsBulkDeleteOpen(false);
  };

  const handleImport = async (data: any[]) => {
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        const imported = data.map((item, index) => {
          const orgIdStr = item.organization_id || item.Organization_ID || '1';
          const org = DUMMY_ORGS.find(o => String(o.id) === String(orgIdStr));
          
          // Enhanced field matching to catch various possible header names for phone/contact
          const phoneRaw = item.contact_number || item.Contact_No || item['Contact No'] || item.contact_no || item.Phone || item.phone || item['Phone Number'] || item.Contact || 'N/A';
          const phoneStr = typeof phoneRaw === 'number' ? `+${phoneRaw}` : phoneRaw;

          return {
            id: Math.max(0, ...branches.map(b => b.id)) + index + 1,
            name: item.name || item.Name || 'Imported Branch',
            code: item.code || item.Code || 'BR-00',
            organization_id: parseInt(orgIdStr),
            organization_name: org ? org.name : 'Unknown Org',
            contact_number: phoneStr,
            address: item.address || item.Address || '',
            warehouses_count: 0,
            is_active: item.Status === 'Inactive' || item.is_active === false ? false : true
          };
        });
        setBranches([...imported, ...branches]);
        resolve();
      }, 1500);
    });
  };

  const filteredBranches = useMemo(() => {
    let result = branches;
    if (orgFilter.length > 0) {
      result = result.filter(b => orgFilter.includes(b.organization_id.toString()));
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(b => 
        b.name.toLowerCase().includes(q) || 
        b.code.toLowerCase().includes(q) ||
        b.organization_name.toLowerCase().includes(q)
      );
    }
    return result;
  }, [branches, orgFilter, searchQuery]);

  const handleCreate = () => {
    setSelectedBranch(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (branch: Branch) => {
    setSelectedBranch(branch);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (branch: Branch) => {
    setSelectedBranch(branch);
    setIsDeleteOpen(true);
  };

  const confirmDelete = () => {
    if (selectedBranch) {
      deleteBranch(selectedBranch.id);
      toast.success('Branch removed');
      setIsDeleteOpen(false);
    }
  };

  const handleFormSubmit = (data: any) => {
    const orgName = DUMMY_ORGS.find(o => o.id === parseInt(data.organization_id))?.name || 'Unknown Org';
    
    if (selectedBranch) {
      updateBranch({ ...selectedBranch, ...data, organization_name: orgName, organization_id: parseInt(data.organization_id) });
      toast.success('Branch updated');
    } else {
      const newBranch = {
        ...data,
        id: Math.max(0, ...branches.map(b => b.id)) + 1,
        organization_name: orgName,
        organization_id: parseInt(data.organization_id),
        warehouses_count: 0
      };
      addBranch(newBranch);
      toast.success('Branch registered');
    }
    setIsFormOpen(false);
  };

  const columns: ColumnDef<Branch>[] = [
    {
      accessorKey: 'name',
      header: 'Branch Information',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950 flex items-center justify-center text-orange-600 dark:text-orange-400 border border-orange-100 dark:border-orange-900">
            <Warehouse size={20} />
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-white leading-tight">{row.original.name}</div>
            <div className="text-[10px] font-bold uppercase text-slate-400 mt-0.5">CODE: {row.original.code}</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'organization_name',
      header: 'Parent Entity',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Building size={14} className="text-slate-400" />
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">{row.original.organization_name}</span>
        </div>
      ),
    },
    {
      accessorKey: 'contact_number',
      header: 'Contact Details',
      cell: ({ row }) => (
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
            <Phone size={12} className="text-slate-400" /> {row.original.contact_number}
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
            <MapPin size={10} className="text-slate-400 shrink-0" /> <span className="truncate max-w-[150px]">{row.original.address}</span>
          </div>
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
        title="Operation Branches" 
        description="Define and manage physical operational hubs across your organizations."
        breadcrumbs={[
          { label: 'Core System', href: '/core' },
          { label: 'Branches' }
        ]}
        actions={
          <div className="flex items-center gap-3">
            <button onClick={handleExport} className="hidden sm:flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm">
              <Download size={16} className="text-orange-600 dark:text-orange-400" /> Export List
            </button>
            <button 
              onClick={() => setIsImportOpen(true)}
              className="hidden sm:flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm"
            >
              <Upload size={16} className="text-orange-600 dark:text-orange-400" /> Mass Import
            </button>
            <button 
              onClick={handleCreate}
              className="flex items-center gap-3 px-6 py-3 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-2xl text-sm font-black shadow-2xl shadow-slate-900/20 hover:scale-105 active:scale-95 transition-all"
            >
              <Plus size={20} /> New Branch
            </button>
          </div>
        }
      />

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
        <div className="relative w-full sm:max-w-md group flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3 text-slate-400 group-focus-within:text-orange-600 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search Hubs..." 
              className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-transparent focus:border-slate-200 dark:focus:border-slate-800 rounded-2xl outline-none focus:ring-4 focus:ring-orange-600/5 text-sm font-medium transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="relative">
             <Filter className="absolute left-3 top-3.5 text-slate-400 group-focus-within:text-orange-600 transition-colors" size={16} />
             <select 
               multiple
               value={orgFilter}
               onChange={(e) => {
                 const values = Array.from(e.target.selectedOptions, (option: any) => option.value);
                 if (values.includes("")) setOrgFilter([]);
                 else setOrgFilter(values);
               }}
               className="pl-10 pr-8 py-2 h-11 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:text-orange-600 focus:ring-4 focus:ring-orange-600/5 outline-none transition-all cursor-pointer"
               style={{ scrollbarWidth: 'none' }}
             >
               <option value="" className="py-1 px-2 checked:bg-orange-600/10">All Organizations</option>
               {DUMMY_ORGS.map(org => (
                 <option key={org.id} value={org.id} className="py-1 px-2 checked:bg-orange-600/10">{org.name}</option>
               ))}
             </select>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden pb-4">
        <DataTable 
          columns={columns} 
          data={filteredBranches}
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

      <BranchForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedBranch ? { ...selectedBranch, organization_id: selectedBranch.organization_id.toString() } : undefined}
        onSubmit={handleFormSubmit}
        organizations={DUMMY_ORGS}
      />

      <ImportWizard 
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        title="Branches"
        onImport={handleImport}
        templateUrl={branchTemplateCsv}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Remove Branch?"
        message={`Are you sure you want to remove '${selectedBranch?.name}'? Operational data for this location will be archived.`}
        confirmText="Remove Branch"
        variant="danger"
      />

      <ConfirmModal 
        isOpen={isBulkDeleteOpen}
        onClose={() => setIsBulkDeleteOpen(false)}
        onConfirm={confirmBulkDelete}
        title="Remove Multiple Branches"
        message={`Are you sure you want to remove ${selectedRows.length} selected branches? This action cannot be undone.`}
        confirmText="Remove Selected"
        variant="danger"
      />
    </div>
  );
}
