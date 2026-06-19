import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { OutletForm } from '../../components/modules/core/OutletForm';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { ImportWizard } from '../../components/shared/ImportWizard';
import { Edit2, Trash2, Plus, Warehouse, MapPin, Store, Building2, Download, Upload, Search, Filter } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';

interface Outlet {
  id: number;
  name: string;
  code: string;
  type: 'WAREHOUSE' | 'RETAIL' | 'POPUP' | 'VIRTUAL';
  address: string;
  is_active: boolean;
}

const DUMMY_OUTLETS: Outlet[] = [
  { id: 1, name: 'Karachi HQ Main', code: 'KHI-01', type: 'WAREHOUSE', address: 'Plot 4, Site Area, Karachi', is_active: true },
  { id: 2, name: 'Gulshan Retail', code: 'GL-05', type: 'RETAIL', address: 'Block 6, Gulshan-e-Iqbal', is_active: true },
  { id: 3, name: 'Islamabad Express', code: 'ISB-02', type: 'WAREHOUSE', address: 'Industrial Area I-9, Islamabad', is_active: true },
  { id: 4, name: 'Faisalabad Mini', code: 'FSD-01', type: 'POPUP', address: 'D-Ground, Faisalabad', is_active: false },
];

export default function OutletsPage() {
  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedOutlet, setSelectedOutlet] = useState<Outlet | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string[]>([]);
  const [selectedRows, setSelectedRows] = useState<Outlet[]>([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  const fetchOutlets = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/outlets');
      setOutlets(response.data.data || response.data);
    } catch (error) {
       console.error('Failed to fetch outlets:', error);
       toast.error('Failed to load outlets');
    } finally {
       setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOutlets();
  }, []);

  const outletTemplateCsv = 'data:text/csv;charset=utf-8,Name,Code,Type,Address,Status\nTest Outlet,OUT-01,RETAIL,123 Main St,Active';

  const handleExport = () => {
    const csvContent = [
      ['Name', 'Code', 'Type', 'Address', 'Status'].join(','),
      ...outlets.map(o => [
        `"${o.name}"`,
        `"${o.code}"`,
        o.type,
        `"${o.address}"`,
        o.is_active ? 'Active' : 'Inactive'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `outlets_export_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Outlets exported successfully');
  };

  const confirmBulkDelete = async () => {
    try {
      await Promise.all(selectedRows.map(r => api.delete(`/outlets/${r.id}`)));
      toast.success(`${selectedRows.length} outlets decommissioned`);
      fetchOutlets();
    } catch (error) {
      console.error('Bulk delete failed:', error);
      toast.error('Some outlets might not have been decommissioned');
    } finally {
      setSelectedRows([]);
      setIsBulkDeleteOpen(false);
    }
  };

  const handleImport = async (data: any[]) => {
    try {
      for (const item of data) {
         await api.post('/outlets', {
            name: item.name || item.Name,
            code: item.code || item.Code,
            type: item.type || item.Type || 'RETAIL',
            address: item.address || item.Address,
            is_active: item.Status !== 'Inactive' && item.is_active !== false
         });
      }
      toast.success('Outlets imported successfully');
      fetchOutlets();
    } catch(err) {
      toast.error('Failed to import some outlets');
    }
    setIsImportOpen(false);
  };

  const filteredOutlets = outlets.filter(o => {
    const matchesSearch = o.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          o.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter.length > 0 ? typeFilter.includes(o.type) : true;
    return matchesSearch && matchesType;
  });

  const handleCreate = () => {
    setSelectedOutlet(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (outlet: Outlet) => {
    setSelectedOutlet(outlet);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (outlet: Outlet) => {
    setSelectedOutlet(outlet);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedOutlet) return;
    try {
      await api.delete(`/outlets/${selectedOutlet.id}`);
      toast.success('Business outlet decommissioned');
      fetchOutlets();
    } catch (error) {
       console.error('Delete outlet failed:', error);
       toast.error('Failed to decommission outlet');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const handleFormSubmit = async (data: any) => {
    try {
      if (selectedOutlet) {
        await api.put(`/outlets/${selectedOutlet.id}`, data);
        toast.success('Outlet profile updated');
      } else {
        await api.post('/outlets', data);
        toast.success('New business outlet commissioned');
      }
      fetchOutlets();
      setIsFormOpen(false);
    } catch (error) {
       
       toast.error('Failed to save outlet');
    }
  };

  const columns: ColumnDef<Outlet>[] = [
    {
      accessorKey: 'name',
      header: 'Outlet / Branch',
      cell: ({ row }) => {
        const icons = {
          WAREHOUSE: Warehouse,
          RETAIL: Store,
          POPUP: Store,
          VIRTUAL: Building2
        };
        const Icon = icons[row.original.type];
        return (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-primary border border-slate-200 dark:border-slate-800">
              <Icon size={18} />
            </div>
            <div>
              <div className="font-bold text-slate-900 dark:text-white leading-tight">{row.original.name}</div>
              <div className="text-[10px] font-mono text-slate-400 mt-0.5">{row.original.code}</div>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'type',
      header: 'Classification',
      cell: ({ row }) => (
        <div className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-bold text-[10px] uppercase text-slate-500 tracking-wider inline-block">
          {row.original.type}
        </div>
      ),
    },
    {
      accessorKey: 'address',
      header: 'Physical Location',
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <MapPin size={12} className="shrink-0" />
          <span className="truncate max-w-[200px]">{row.original.address}</span>
        </div>
      ),
    },
    {
      accessorKey: 'is_active',
      header: 'Integrity',
      cell: ({ row }) => <StatusBadge status={row.original.is_active} />,
    },
    {
      id: 'actions',
      header: 'Control',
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
        title="Business Outlets" 
        description="Define and manage physical showrooms, distribution warehouses, and virtual sale points."
        breadcrumbs={[
          { label: 'Core Configuration', href: '/core' },
          { label: 'Outlets' }
        ]}
        actions={
          <div className="flex items-center gap-3">
            <button onClick={handleExport} className="hidden sm:flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm">
              <Download size={16} className="text-primary" /> Export List
            </button>
            <button 
              onClick={() => setIsImportOpen(true)}
              className="hidden sm:flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm"
            >
              <Upload size={16} className="text-primary" /> Mass Import
            </button>
            <button 
              onClick={handleCreate}
              className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:scale-105 active:scale-95 transition-all"
            >
              <Plus size={18} /> New Point of Sale
            </button>
          </div>
        }
      />

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
        <div className="relative w-full sm:max-w-md group flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search Outlets..." 
              className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-transparent focus:border-slate-200 dark:focus:border-slate-800 rounded-2xl outline-none focus:ring-4 focus:ring-primary/5 text-sm font-medium transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="relative">
             <Filter className="absolute left-3 top-3.5 text-slate-400 group-focus-within:text-primary transition-colors" size={16} />
             <select 
               multiple
               value={typeFilter}
               onChange={(e) => {
                 const values = Array.from(e.target.selectedOptions, (option: any) => option.value);
                 if (values.includes("")) setTypeFilter([]);
                 else setTypeFilter(values);
               }}
               className="pl-10 pr-8 py-2 h-11 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:text-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all cursor-pointer"
               style={{ scrollbarWidth: 'none' }}
             >
               <option value="" className="py-1 px-2 checked:bg-primary/10">All Types</option>
               <option value="RETAIL" className="py-1 px-2 checked:bg-primary/10">Retail</option>
               <option value="WAREHOUSE" className="py-1 px-2 checked:bg-primary/10">Warehouse</option>
               <option value="POPUP" className="py-1 px-2 checked:bg-primary/10">Popup</option>
               <option value="VIRTUAL" className="py-1 px-2 checked:bg-primary/10">Virtual</option>
             </select>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden pb-4 mt-4">
        <DataTable 
          columns={columns} 
          data={filteredOutlets}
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

      <OutletForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedOutlet}
        onSubmit={handleFormSubmit}
      />

      <ImportWizard 
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        title="Outlets"
        onImport={handleImport}
        templateUrl={outletTemplateCsv}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Suspend Outlet Operations?"
        message={`Warning: decommissioning '${selectedOutlet?.name}' will prevent any stock movements or sales from this location. Global inventory will adjust accordingly.`}
        confirmText="Suspend Outlet"
        variant="danger"
      />

      <ConfirmModal 
        isOpen={isBulkDeleteOpen}
        onClose={() => setIsBulkDeleteOpen(false)}
        onConfirm={confirmBulkDelete}
        title="Suspend Multiple Outlets"
        message={`Are you sure you want to suspend ${selectedRows.length} selected outlets? Sales and inventory activities will be restricted.`}
        confirmText="Suspend Selected"
        variant="danger"
      />
    </div>
  );
}
