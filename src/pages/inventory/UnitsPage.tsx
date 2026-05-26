import React, { useState } from 'react';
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

const DUMMY_UNITS: Unit[] = [
  { id: 1, name: 'Pieces', short_name: 'pcs', allow_decimal: false, is_active: true },
  { id: 2, name: 'Kilogram', short_name: 'kg', allow_decimal: true, is_active: true },
  { id: 3, name: 'Liter', short_name: 'ltr', allow_decimal: true, is_active: true },
  { id: 4, name: 'Box', short_name: 'box', allow_decimal: false, is_active: true },
  { id: 5, name: 'Packet', short_name: 'pkt', allow_decimal: false, is_active: true },
];

export default function UnitsPage() {
  const [units, setUnits] = useState<Unit[]>(DUMMY_UNITS);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<Unit | undefined>(undefined);
  const [selectedRows, setSelectedRows] = useState<Unit[]>([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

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

  const confirmDelete = () => {
    setUnits(prev => prev.filter(u => u.id !== selectedUnit?.id));
    toast.success('Unit of measure removed');
    setIsDeleteOpen(false);
  };

  const confirmBulkDelete = () => {
    const idsToDelete = selectedRows.map(r => r.id);
    setUnits(prev => prev.filter(u => !idsToDelete.includes(u.id)));
    toast.success(`${selectedRows.length} units removed from catalog`);
    setSelectedRows([]);
    setIsBulkDeleteOpen(false);
  };

  const handleFormSubmit = (data: any) => {
    if (selectedUnit) {
      setUnits(prev => prev.map(u => u.id === selectedUnit.id ? { ...u, ...data } : u));
      toast.success('Unit measurements updated');
    } else {
      const newUnit = {
        ...data,
        id: Math.max(...units.map(u => u.id)) + 1
      };
      setUnits(prev => [newUnit, ...prev]);
      toast.success('New unit added successfully');
    }
    setIsFormOpen(false);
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
