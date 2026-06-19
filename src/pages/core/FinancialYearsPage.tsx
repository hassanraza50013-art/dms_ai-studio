import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { FinancialYearForm } from '../../components/modules/core/FinancialYearForm';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { ImportWizard } from '../../components/shared/ImportWizard';
import { Edit2, Trash2, Plus, CalendarRange, Lock, Unlock, Download, Upload, Search, Filter } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';

interface FinancialYear {
  id: number;
  name: string;
  start_date: string;
  end_date: string;
  status: 'OPEN' | 'CLOSED' | 'FROZEN';
  is_active: boolean;
}

export default function FinancialYearsPage() {
  const [years, setYears] = useState<FinancialYear[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedYear, setSelectedYear] = useState<FinancialYear | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [selectedRows, setSelectedRows] = useState<FinancialYear[]>([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  const fetchYears = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/financial_years');
      setYears(response.data.data || response.data);
    } catch (error) {
       console.error('Failed to fetch financial years:', error);
       toast.error('Failed to load financial years');
    } finally {
       setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchYears();
  }, []);

  const fyearTemplateCsv = 'data:text/csv;charset=utf-8,Name,Start_Date,End_Date,Status,Is_Active\nFY 2025-26,2025-07-01,2026-06-30,OPEN,true';

  const handleExport = () => {
    const csvContent = [
      ['Name', 'Start Date', 'End Date', 'Status', 'Is Active'].join(','),
      ...years.map(y => [
        `"${y.name}"`,
        y.start_date,
        y.end_date,
        y.status,
        y.is_active ? 'Active' : 'Inactive'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `financial_years_export_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Financial Years exported successfully');
  };

  const confirmBulkDelete = async () => {
    try {
      await Promise.all(selectedRows.map(r => api.delete(`/financial_years/${r.id}`)));
      toast.success(`${selectedRows.length} fiscal periods deprecated`);
      fetchYears();
    } catch (error) {
      console.error('Bulk delete failed:', error);
      toast.error('Some fiscal periods might not have been deleted');
    } finally {
      setSelectedRows([]);
      setIsBulkDeleteOpen(false);
    }
  };

  const handleImport = async (data: any[]) => {
    try {
      for (const item of data) {
         await api.post('/financial_years', {
            name: item.name || item.Name,
            start_date: item.start_date || item.Start_Date,
            end_date: item.end_date || item.End_Date,
            status: item.status || item.Status || 'OPEN',
            is_active: item.Is_Active !== 'false' && item.is_active !== false
         });
      }
      toast.success('Financial Years imported successfully');
      fetchYears();
    } catch(err) {
      toast.error('Failed to import some financial years');
    }
    setIsImportOpen(false);
  };

  const handleCreate = () => {
    setSelectedYear(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (year: FinancialYear) => {
    setSelectedYear(year);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (year: FinancialYear) => {
    setSelectedYear(year);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedYear) return;
    try {
      await api.delete(`/financial_years/${selectedYear.id}`);
      toast.success('Fiscal period record archived');
      fetchYears();
    } catch (error) {
       console.error('Delete year failed:', error);
       toast.error('Failed to archive fiscal period');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const handleFormSubmit = async (data: any) => {
    try {
      if (selectedYear) {
        await api.put(`/financial_years/${selectedYear.id}`, data);
        toast.success('Fiscal period updated');
      } else {
        await api.post('/financial_years', data);
        toast.success('New fiscal period configured');
      }
      fetchYears();
      setIsFormOpen(false);
    } catch (error) {
       
       toast.error('Failed to save fiscal period');
    }
  };

  const filteredYears = years.filter(y => {
    const matchesSearch = y.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter.length > 0 ? statusFilter.includes(y.status) : true;
    return matchesSearch && matchesStatus;
  });

  const columns: ColumnDef<FinancialYear>[] = [
    {
      accessorKey: 'name',
      header: 'Fiscal Period',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600 border border-indigo-100 dark:border-indigo-900/30">
            <CalendarRange size={18} />
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-white leading-tight">{row.original.name}</div>
            <div className="text-[10px] font-mono text-slate-400 mt-0.5 whitespace-nowrap">
              {row.original.start_date} → {row.original.end_date}
            </div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Ledger State',
      cell: ({ row }) => {
        const statusMap: any = {
          OPEN: { label: 'Open', color: 'bg-emerald-100 text-emerald-600', icon: Unlock },
          CLOSED: { label: 'Closed', color: 'bg-slate-100 text-slate-600', icon: Lock },
          FROZEN: { label: 'Auditing', color: 'bg-amber-100 text-amber-600', icon: Lock },
        };
        const config = statusMap[row.original.status];
        const Icon = config.icon;
        return (
          <div className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 ${config.color}`}>
            <Icon size={10} />
            {config.label}
          </div>
        );
      },
    },
    {
      accessorKey: 'is_active',
      header: 'Active',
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
        title="Fiscal Periods" 
        description="Configure your business financial years. Controls the ledger rollover and reporting cycles."
        breadcrumbs={[
          { label: 'Core Configuration', href: '/core' },
          { label: 'Financial Years' }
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
              className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:scale-105 active:scale-95 transition-all"
            >
              <Plus size={18} /> Define Next Year
            </button>
          </div>
        }
      />

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm mt-0 mb-4">
        <div className="relative w-full sm:max-w-md group flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3 text-slate-400 group-focus-within:text-secondary transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search Fiscal Periods..." 
              className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-transparent focus:border-slate-200 dark:focus:border-slate-800 rounded-2xl outline-none focus:ring-4 focus:ring-secondary/5 text-sm font-medium transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="relative">
             <Filter className="absolute left-3 top-3.5 text-slate-400 group-focus-within:text-secondary transition-colors" size={16} />
             <select 
               multiple
               value={statusFilter}
               onChange={(e) => {
                 const values = Array.from(e.target.selectedOptions, (option: any) => option.value);
                 if (values.includes("")) setStatusFilter([]);
                 else setStatusFilter(values);
               }}
               className="pl-10 pr-8 py-2 h-11 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:text-secondary focus:ring-4 focus:ring-secondary/5 outline-none transition-all cursor-pointer"
               style={{ scrollbarWidth: 'none' }}
             >
               <option value="" className="py-1 px-2 checked:bg-secondary/10">All States</option>
               <option value="OPEN" className="py-1 px-2 checked:bg-secondary/10">Open</option>
               <option value="CLOSED" className="py-1 px-2 checked:bg-secondary/10">Closed</option>
             </select>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden pb-4">
        <DataTable 
          columns={columns} 
          data={filteredYears}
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

      <FinancialYearForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedYear}
        onSubmit={handleFormSubmit}
      />

      <ImportWizard 
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        title="Fiscal Periods"
        onImport={handleImport}
        templateUrl={fyearTemplateCsv}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Archive Fiscal Record?"
        message={`Are you sure you want to archive '${selectedYear?.name}'? Note: you can only delete periods that have zero accounting entries.`}
        confirmText="Archive Record"
        variant="danger"
      />

      <ConfirmModal 
        isOpen={isBulkDeleteOpen}
        onClose={() => setIsBulkDeleteOpen(false)}
        onConfirm={confirmBulkDelete}
        title="Archive Multiple Fiscal Periods"
        message={`Are you sure you want to archive ${selectedRows.length} selected fiscal periods?`}
        confirmText="Remove Selected"
        variant="danger"
      />
    </div>
  );
}
