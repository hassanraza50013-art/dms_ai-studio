import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { TaxForm } from '../../components/modules/core/TaxForm';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { ImportWizard } from '../../components/shared/ImportWizard';
import { Edit2, Trash2, Plus, Percent, ShieldCheck, Scale, Download, Upload, Search, Filter } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';

interface Tax {
  id: number;
  name: string;
  rate: number;
  type: 'PERCENTAGE' | 'FIXED';
  is_active: boolean;
}

const DUMMY_TAXES: Tax[] = [
  { id: 1, name: 'General Sales Tax (GST)', rate: 18, type: 'PERCENTAGE', is_active: true },
  { id: 2, name: 'Punjab Sales Tax (PST)', rate: 16, type: 'PERCENTAGE', is_active: true },
  { id: 3, name: 'Withholding Tax (WHT)', rate: 5, type: 'PERCENTAGE', is_active: true },
  { id: 4, name: 'Service Cess Flat', rate: 200, type: 'FIXED', is_active: false },
];

export default function TaxesPage() {
  const [taxes, setTaxes] = useState<Tax[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedTax, setSelectedTax] = useState<Tax | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string[]>([]);
  const [selectedRows, setSelectedRows] = useState<Tax[]>([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  const fetchTaxes = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/taxes');
      setTaxes(response.data.data || response.data);
    } catch (error) {
       console.error('Failed to fetch taxes:', error);
       toast.error('Failed to load taxes');
    } finally {
       setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTaxes();
  }, []);

  const taxTemplateCsv = 'data:text/csv;charset=utf-8,Name,Rate,Type,Status\nTest Tax,10,PERCENTAGE,Active';

  const handleExport = () => {
    const csvContent = [
      ['Name', 'Rate', 'Type', 'Status'].join(','),
      ...taxes.map(t => [
        `"${t.name}"`,
        t.rate,
        t.type,
        t.is_active ? 'Active' : 'Inactive'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `taxes_export_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Taxes exported successfully');
  };

  const confirmBulkDelete = async () => {
    try {
      await Promise.all(selectedRows.map(r => api.delete(`/taxes/${r.id}`)));
      toast.success(`${selectedRows.length} tax protocols deprecated`);
      fetchTaxes();
    } catch (error) {
      console.error('Bulk delete failed:', error);
      toast.error('Some taxes might not have been deleted');
    } finally {
      setSelectedRows([]);
      setIsBulkDeleteOpen(false);
    }
  };

  const handleImport = async (data: any[]) => {
    try {
      for (const item of data) {
         await api.post('/taxes', {
            name: item.name || item.Name,
            rate: parseFloat(item.rate || item.Rate || '0'),
            type: item.type || item.Type || 'PERCENTAGE',
            description: item.description || item.Description || '',
            is_active: item.Status !== 'Inactive' && item.is_active !== false
         });
      }
      toast.success('Taxes imported successfully');
      fetchTaxes();
    } catch(err) {
      toast.error('Failed to import some taxes');
    }
    setIsImportOpen(false);
  };

  const filteredTaxes = taxes.filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter.length > 0 ? typeFilter.includes(t.type) : true;
    return matchesSearch && matchesType;
  });

  const handleCreate = () => {
    setSelectedTax(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (tax: Tax) => {
    setSelectedTax(tax);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (tax: Tax) => {
    setSelectedTax(tax);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedTax) return;
    try {
      await api.delete(`/taxes/${selectedTax.id}`);
      toast.success('Tax policy deprecated');
      fetchTaxes();
    } catch (error) {
       console.error('Delete tax failed:', error);
       toast.error('Failed to deprecate tax');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const handleFormSubmit = async (data: any) => {
    try {
      if (selectedTax) {
        await api.put(`/taxes/${selectedTax.id}`, data);
        toast.success('Tax configuration updated');
      } else {
        await api.post('/taxes', data);
        toast.success('New tax policy initialized');
      }
      fetchTaxes();
      setIsFormOpen(false);
    } catch (error) {
       
       toast.error('Failed to save tax policy');
    }
  };

  const columns: ColumnDef<Tax>[] = [
    {
      accessorKey: 'name',
      header: 'Tax Authority / Policy',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center text-orange-600 border border-orange-100 dark:border-orange-900/30">
            <Percent size={18} />
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-white leading-tight">{row.original.name}</div>
            <div className="text-[10px] font-bold text-slate-400 mt-0.5 uppercase tracking-widest">{row.original.type} APPLICATION</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'rate',
      header: 'Effective Load',
      cell: ({ row }) => (
        <div className="flex items-baseline gap-1">
          <span className="font-mono font-black text-sm text-slate-900 dark:text-white">
            {row.original.rate?.toLocaleString()}
          </span>
          <span className="text-[10px] font-bold text-slate-400 uppercase">
            {row.original.type === 'PERCENTAGE' ? '%' : 'FIXED'}
          </span>
        </div>
      ),
    },
    {
      accessorKey: 'is_active',
      header: 'Legislative Status',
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
        title="Tax Configuration" 
        description="Standardize fiscal taxation across different regions and business types. Ensure compliant billing automation."
        breadcrumbs={[
          { label: 'Core Configuration', href: '/core' },
          { label: 'Taxes' }
        ]}
        actions={
          <div className="flex items-center gap-3">
            <button onClick={handleExport} className="hidden sm:flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm">
              <Download size={16} className="text-orange-600" /> Export List
            </button>
            <button 
              onClick={() => setIsImportOpen(true)}
              className="hidden sm:flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm"
            >
              <Upload size={16} className="text-orange-600" /> Mass Import
            </button>
            <button 
              onClick={handleCreate}
              className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:scale-105 active:scale-95 transition-all"
            >
              <Plus size={18} /> New Tax Rate
            </button>
          </div>
        }
      />

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm mt-0 mb-2">
        <div className="relative w-full sm:max-w-md group flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3 text-slate-400 group-focus-within:text-orange-600 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search Tax Profiles..." 
              className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-transparent focus:border-slate-200 dark:focus:border-slate-800 rounded-2xl outline-none focus:ring-4 focus:ring-orange-600/5 text-sm font-medium transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="relative">
             <Filter className="absolute left-3 top-3.5 text-slate-400 group-focus-within:text-orange-600 transition-colors" size={16} />
             <select 
               multiple
               value={typeFilter}
               onChange={(e) => {
                 const values = Array.from(e.target.selectedOptions, (option: any) => option.value);
                 if (values.includes("")) setTypeFilter([]);
                 else setTypeFilter(values);
               }}
               className="pl-10 pr-8 py-2 h-11 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:text-orange-600 focus:ring-4 focus:ring-orange-600/5 outline-none transition-all cursor-pointer"
               style={{ scrollbarWidth: 'none' }}
             >
               <option value="" className="py-1 px-2 checked:bg-orange-600/10">All Types</option>
               <option value="PERCENTAGE" className="py-1 px-2 checked:bg-orange-600/10">Percentage</option>
               <option value="FIXED" className="py-1 px-2 checked:bg-orange-600/10">Fixed Load</option>
             </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 flex items-center gap-6">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 flex items-center justify-center">
             <ShieldCheck size={28} />
          </div>
          <div>
            <div className="text-2xl font-black font-mono">03</div>
            <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Active Tax Protocols</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 flex items-center gap-6">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/30 text-blue-600 flex items-center justify-center">
             <Scale size={28} />
          </div>
          <div>
            <div className="text-2xl font-black font-mono">18.00%</div>
            <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Avg Transaction Load</div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden pb-4 mt-4">
        <DataTable 
          columns={columns} 
          data={filteredTaxes}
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

      <TaxForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedTax}
        onSubmit={handleFormSubmit}
      />

      <ImportWizard 
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        title="Valid Taxes"
        onImport={handleImport}
        templateUrl={taxTemplateCsv}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Remove Tax Protocol?"
        message={`Are you sure you want to stop applying '${selectedTax?.name}'? Historical invoices will remain unchanged, but new transactions will immediately omit this tax.`}
        confirmText="Remove Protocol"
        variant="danger"
      />

      <ConfirmModal 
        isOpen={isBulkDeleteOpen}
        onClose={() => setIsBulkDeleteOpen(false)}
        onConfirm={confirmBulkDelete}
        title="Remove Multiple Tax Protocols"
        message={`Are you sure you want to remove ${selectedRows.length} selected tax rates? This may affect your business compliance.`}
        confirmText="Remove Selected"
        variant="danger"
      />
    </div>
  );
}
