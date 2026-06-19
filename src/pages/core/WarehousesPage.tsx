import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { WarehouseForm } from '../../components/modules/core/WarehouseForm';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { ImportWizard } from '../../components/shared/ImportWizard';
import { Edit2, Trash2, Plus, Warehouse, MapPin, Building, Package, Layers, Download, Upload, Search, Filter } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';
import { cn } from '../../lib/utils';
import { useCoreStore, WarehouseEntity } from '../../store/coreStore';

export default function WarehousesPage() {
  const { branches: DUMMY_BRANCHES } = useCoreStore();
  const [warehouses, setWarehouses] = useState<WarehouseEntity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState<WarehouseEntity | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');
  const [branchFilter, setBranchFilter] = useState<string[]>([]);
  const [selectedRows, setSelectedRows] = useState<WarehouseEntity[]>([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  const fetchWarehouses = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/warehouses');
      setWarehouses(response.data.data || response.data);
    } catch (error) {
      console.error('Failed to fetch warehouses:', error);
      toast.error('Failed to load warehouses');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWarehouses();
  }, []);

  const warehouseTemplateCsv = 'data:text/csv;charset=utf-8,Name,Code,Branch_ID,Address,Status\nTest Warehouse,WH-01,1,123 Main St,Active';

  const handleExport = () => {
    const csvContent = [
      ['Name', 'Code', 'Branch', 'Address', 'Capacity Used', 'Status'].join(','),
      ...warehouses.map(w => [
        `"${w.name}"`,
        `"${w.code}"`,
        `"${w.branch_name}"`,
        `"${w.address}"`,
        w.capacity_used,
        w.is_active ? 'Active' : 'Inactive'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `warehouses_export_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Warehouses exported successfully');
  };

  const confirmBulkDelete = async () => {
    try {
      await Promise.all(selectedRows.map(r => api.delete(`/warehouses/${r.id}`)));
      toast.success(`${selectedRows.length} warehouses removed`);
      fetchWarehouses();
    } catch (error) {
      console.error('Bulk delete failed:', error);
      toast.error('Some warehouses might not have been removed');
    } finally {
      setSelectedRows([]);
      setIsBulkDeleteOpen(false);
    }
  };

  const handleImport = async (data: any[]) => {
    try {
      for (const item of data) {
         await api.post('/warehouses', {
            name: item.name || item.Name,
            code: item.code || item.Code,
            branch_id: item.branch_id || item.Branch_ID || 1,
            address: item.address || item.Address,
            is_active: item.Status !== 'Inactive' && item.is_active !== false
         });
      }
      toast.success('Warehouses imported successfully');
      fetchWarehouses();
    } catch(err) {
      toast.error('Failed to import some warehouses');
    }
    setIsImportOpen(false);
  };

  const filteredWarehouses = warehouses.filter(w => {
    const matchesSearch = w.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          w.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (w.branch_name && w.branch_name.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesBranch = branchFilter.length > 0 ? branchFilter.includes(String(w.branch_id)) : true;
    return matchesSearch && matchesBranch;
  });

  const handleCreate = () => {
    setSelectedWarehouse(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (wh: WarehouseEntity) => {
    setSelectedWarehouse(wh);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (wh: WarehouseEntity) => {
    setSelectedWarehouse(wh);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedWarehouse) return;
    try {
      await api.delete(`/warehouses/${selectedWarehouse.id}`);
      toast.success('Warehouse removed');
      fetchWarehouses();
    } catch (error) {
      console.error('Delete warehouse failed:', error);
      toast.error('Failed to remove warehouse');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const handleFormSubmit = async (data: any) => {
    try {
      if (selectedWarehouse) {
        await api.put(`/warehouses/${selectedWarehouse.id}`, data);
        toast.success('Warehouse configuration updated');
      } else {
        await api.post('/warehouses', data);
        toast.success('New warehouse storage provisioned');
      }
      fetchWarehouses();
      setIsFormOpen(false);
    } catch (error) {
       
       toast.error('Failed to save warehouse');
    }
  };

  const columns: ColumnDef<WarehouseEntity>[] = [
    {
      accessorKey: 'name',
      header: 'Storage Facility',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950 flex items-center justify-center text-sky-600 dark:text-sky-400 border border-sky-100 dark:border-sky-900">
            <Warehouse size={20} />
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-white leading-tight">{row.original.name}</div>
            <div className="text-[10px] font-black uppercase text-slate-400 mt-0.5 tracking-tighter">REF: {row.original.code}</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'branch_name',
      header: 'Control Branch',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Building size={14} className="text-slate-400" />
          <span className="text-xs font-bold text-slate-600 dark:text-slate-400">{row.original.branch_name}</span>
        </div>
      ),
    },
    {
      accessorKey: 'capacity_used',
      header: 'Utilization',
      cell: ({ row }) => (
        <div className="w-full max-w-[120px] space-y-1.5">
          <div className="flex items-center justify-between text-[10px] font-black uppercase">
            <span className="text-slate-400">Occupancy</span>
            <span className={row.original.capacity_used > 80 ? 'text-danger' : 'text-slate-500'}>{row.original.capacity_used}%</span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div 
              className={cn(
                "h-full transition-all duration-1000",
                row.original.capacity_used > 85 ? "bg-danger" : 
                row.original.capacity_used > 60 ? "bg-warning" : "bg-success"
              )}
              style={{ width: `${row.original.capacity_used}%` }}
            />
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'address',
      header: 'Location',
      cell: ({ row }) => (
        <div className="flex items-start gap-1 text-[11px] text-slate-500 font-medium max-w-[200px]">
          <MapPin size={12} className="text-slate-400 shrink-0 mt-0.5" />
          <span className="line-clamp-2">{row.original.address}</span>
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
            title="Inventory View"
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-sky-500 rounded-lg transition-all"
          >
            <Layers size={16} />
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

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Inventory Warehouses" 
        description="Configure and monitor physical storage facilities and inventory hubs across multiple branches."
        breadcrumbs={[
          { label: 'Core System', href: '/core' },
          { label: 'Warehouses' }
        ]}
        actions={
          <div className="flex items-center gap-3">
            <button onClick={handleExport} className="hidden sm:flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm">
              <Download size={16} className="text-secondary" /> Export List
            </button>
            <button 
              onClick={() => setIsImportOpen(true)}
              className="hidden sm:flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm"
            >
              <Upload size={16} className="text-secondary" /> Mass Import
            </button>
            <button 
              onClick={handleCreate}
              className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-sm font-black shadow-xl shadow-slate-200 dark:shadow-none hover:scale-105 active:scale-95 transition-all"
            >
              <Plus size={18} /> Provision Storage
            </button>
          </div>
        }
      />

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm mt-0 mb-4">
        <div className="relative w-full sm:max-w-md group flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3 text-slate-400 group-focus-within:text-sky-600 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search Warehouses..." 
              className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-transparent focus:border-slate-200 dark:focus:border-slate-800 rounded-2xl outline-none focus:ring-4 focus:ring-sky-600/5 text-sm font-medium transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="relative">
             <Filter className="absolute left-3 top-3.5 text-slate-400 group-focus-within:text-sky-600 transition-colors" size={16} />
             <select 
               multiple
               value={branchFilter}
               onChange={(e) => {
                 const values = Array.from(e.target.selectedOptions, (option: any) => option.value);
                 if (values.includes("")) setBranchFilter([]);
                 else setBranchFilter(values);
               }}
               className="pl-10 pr-8 py-2 h-11 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:text-sky-600 focus:ring-4 focus:ring-sky-600/5 outline-none transition-all cursor-pointer"
               style={{ scrollbarWidth: 'none' }}
             >
               <option value="" className="py-1 px-2 checked:bg-sky-600/10">All Branches</option>
               {DUMMY_BRANCHES.map(b => (
                 <option key={b.id} value={b.id} className="py-1 px-2 checked:bg-sky-600/10">{b.name}</option>
               ))}
             </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-2">
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
            <Warehouse size={24} />
          </div>
          <div>
            <div className="text-2xl font-black">{warehouses.length}</div>
            <div className="text-[10px] font-bold uppercase text-slate-400">Total Facilities</div>
          </div>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500">
            <Package size={24} />
          </div>
          <div>
            <div className="text-2xl font-black">68%</div>
            <div className="text-[10px] font-bold uppercase text-slate-400">Avg Utilization</div>
          </div>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-danger/10 flex items-center justify-center text-danger">
            <Plus size={24} className="rotate-45" />
          </div>
          <div>
            <div className="text-2xl font-black">1</div>
            <div className="text-[10px] font-bold uppercase text-slate-400">Near Capacity</div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden pb-4">
        <DataTable 
          columns={columns} 
          data={filteredWarehouses}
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

      <WarehouseForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedWarehouse}
        onSubmit={handleFormSubmit}
        branches={DUMMY_BRANCHES}
      />

      <ImportWizard 
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        title="Warehouses"
        onImport={handleImport}
        templateUrl={warehouseTemplateCsv}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Decommission Warehouse?"
        message={`Warning: You are about to decommission '${selectedWarehouse?.name}'. This action will restrict new inventory movements to this location. Ensure all stock has been reconciled.`}
        confirmText="Decommission"
        variant="danger"
      />

      <ConfirmModal 
        isOpen={isBulkDeleteOpen}
        onClose={() => setIsBulkDeleteOpen(false)}
        onConfirm={confirmBulkDelete}
        title="Decommission Multiple Warehouses"
        message={`Are you sure you want to remove ${selectedRows.length} selected warehouses? Ensure all stock has been reconciled.`}
        confirmText="Remove Selected"
        variant="danger"
      />
    </div>
  );
}
