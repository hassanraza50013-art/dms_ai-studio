import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { UnitForm } from '../../components/modules/inventory/UnitForm';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Plus, Scale, Info } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';

interface Unit {
  id: number;
  name: string;
  short_name: string;
  allow_decimal: boolean;
  is_active: boolean;
}

export default function UnitsPage() {
  const [units, setUnits] = useState<Unit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<Unit | undefined>(undefined);
  const [selectedRows, setSelectedRows] = useState<Unit[]>([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  const fetchUnits = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/units');
      setUnits(response.data.data || response.data);
    } catch (error) {
      console.error('Failed to fetch units:', error);
      toast.error('Failed to load units');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUnits();
  }, []);

  const handleCreate = () => {
    setSelectedUnit(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (unit: Unit) => {
    setSelectedUnit(unit);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (unit: Unit) => {
    setSelectedUnit(unit);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedUnit) return;
    try {
      await api.delete(`/units/${selectedUnit.id}`);
      toast.success('Unit of measure removed');
      fetchUnits();
    } catch (error) {
      console.error('Delete unit failed:', error);
      toast.error('Failed to remove unit');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const confirmBulkDelete = async () => {
    try {
      await Promise.all(selectedRows.map(r => api.delete(`/units/${r.id}`)));
      toast.success(`${selectedRows.length} units removed from catalog`);
      fetchUnits();
    } catch (error) {
      console.error('Bulk delete failed:', error);
      toast.error('Some units might not have been removed');
    } finally {
      setSelectedRows([]);
      setIsBulkDeleteOpen(false);
    }
  };

  const handleFormSubmit = async (data: any) => {
    try {
      if (selectedUnit) {
        await api.put(`/units/${selectedUnit.id}`, data);
        toast.success('Unit measurements updated');
      } else {
        await api.post('/units', data);
        toast.success('New unit added successfully');
      }
      fetchUnits();
      setIsFormOpen(false);
    } catch (error: any) {
      
      if (error.response?.data?.errors) {
        const errorMessages = Object.values(error.response.data.errors).flat().join(', ');
        toast.error(errorMessages || 'Failed to save');
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Failed to save. Please check inputs.');
      }
    }
  };

  const columns: ColumnDef<Unit>[] = [
    {
      accessorKey: 'name',
      header: 'Measurement Unit',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 border border-slate-200 dark:border-slate-700 font-black">
            {row.original.short_name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-white leading-tight">{row.original.name}</div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-0.5">Symbol: {row.original.short_name}</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'allow_decimal',
      header: 'Precision',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          {row.original.allow_decimal ? (
            <div className="px-2 py-0.5 bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 rounded text-[10px] font-bold uppercase tracking-wider">
              Decimal Support
            </div>
          ) : (
            <div className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-400 rounded text-[10px] font-bold uppercase tracking-wider">
              Whole Units Only
            </div>
          )}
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
        title="Units of Measure" 
        description="Standardize quantity measurements for procurement and retail operations."
        breadcrumbs={[
          { label: 'Inventory', href: '/inventory' },
          { label: 'Units' }
        ]}
        actions={
          <button 
            onClick={handleCreate}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:scale-105 active:scale-95 transition-all"
          >
            <Plus size={18} /> Define New Unit
          </button>
        }
      />

      <div className="p-4 bg-indigo-50/50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-900/30 rounded-2xl flex items-start gap-4">
        <div className="p-2 bg-white dark:bg-slate-900 rounded-lg text-indigo-500 shadow-sm">
          <Info size={20} />
        </div>
        <div className="flex-1">
          <h4 className="text-sm font-bold text-indigo-900 dark:text-indigo-300">Standardization Tip</h4>
          <p className="text-xs text-indigo-700/70 dark:text-indigo-400/70 leading-relaxed mt-0.5">
            Maintain consistent symbols (e.g. use 'kg' instead of 'Kilo') to ensure accurate inventory reconciliation and unit conversion across branches.
          </p>
        </div>
      </div>

      <DataTable 
        columns={columns} 
        data={units} 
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

      <UnitForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedUnit}
        onSubmit={handleFormSubmit}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Remove Unit?"
        message={`Are you sure you want to remove '${selectedUnit?.name}'? This may affect products using this unit in the catalog.`}
        confirmText="Confirm"
        variant="danger"
      />

      <ConfirmModal 
        isOpen={isBulkDeleteOpen}
        onClose={() => setIsBulkDeleteOpen(false)}
        onConfirm={confirmBulkDelete}
        title="Delete Multiple Units"
        message={`Are you sure you want to remove ${selectedRows.length} selected units? Make sure they are not actively tracking metrics.`}
        confirmText="Delete Selected"
        variant="danger"
      />
    </div>
  );
}
