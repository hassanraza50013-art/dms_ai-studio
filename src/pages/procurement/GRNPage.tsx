import React, { useState } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Plus, ArrowDownLeft, Truck, Warehouse, Calendar, CheckCircle2, ShieldEllipsis, Package } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';

interface GRN {
  id: number;
  grn_number: string;
  po_reference: string;
  supplier: string;
  warehouse: string;
  date: string;
  items_received: number;
  status: 'PENDING_QA' | 'VERIFIED' | 'REJECTED';
}

const DUMMY_GRNS: GRN[] = [
  { id: 1, grn_number: 'GRN-24-001', po_reference: 'PO-2024-102', supplier: 'Tech Wholesale', warehouse: 'Karachi HQ Main', date: '2024-05-20', items_received: 450, status: 'VERIFIED' },
  { id: 2, grn_number: 'GRN-24-002', po_reference: 'PO-2024-105', supplier: 'Zircon Importers', warehouse: 'Lahore Mini Store', date: '2024-05-24', items_received: 24, status: 'PENDING_QA' },
  { id: 3, grn_number: 'GRN-24-003', po_reference: 'PO-2024-106', supplier: 'Pak Packaging', warehouse: 'Karachi HQ Main', date: '2024-05-26', items_received: 1000, status: 'VERIFIED' },
];

import { GoodsReceiveForm } from '../../components/modules/procurement/GoodsReceiveForm';

export default function GRNPage() {
  const [grns, setGrns] = useState<GRN[]>(DUMMY_GRNS);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedGRN, setSelectedGRN] = useState<GRN | undefined>(undefined);

  const handleCreate = () => {
    setSelectedGRN(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (grn: GRN) => {
    setSelectedGRN(grn);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (grn: GRN) => {
    setSelectedGRN(grn);
    setIsDeleteOpen(true);
  };

  const confirmDelete = () => {
    setGrns(prev => prev.filter(g => g.id !== selectedGRN?.id));
    toast.success('Goods Receipt Note deleted. Inventory variance logged.');
    setIsDeleteOpen(false);
  };

  const handleFormSubmit = (data: any) => {
    if (selectedGRN) {
      setGrns(prev => prev.map(g => g.id === selectedGRN.id ? { ...g, ...data } : g));
      toast.success('Goods Receipt Note updated');
    } else {
      const newGRN = {
        ...data,
        id: Math.max(0, ...grns.map(g => g.id)) + 1,
      };
      setGrns(prev => [newGRN, ...prev]);
      toast.success('New Goods Receipt Note processed');
    }
    setIsFormOpen(false);
  };

  const columns: ColumnDef<GRN>[] = [
    {
      accessorKey: 'grn_number',
      header: 'GRN Ref',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600 border border-indigo-100 dark:border-indigo-900/30">
            <ArrowDownLeft size={18} />
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-white leading-tight">{row.original.grn_number}</div>
            <div className="text-[10px] font-mono text-slate-400 mt-0.5 whitespace-nowrap uppercase tracking-widest">PO: {row.original.po_reference}</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'supplier',
      header: 'Received From',
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
          <Truck size={12} className="text-slate-400" />
          {row.original.supplier}
        </div>
      ),
    },
    {
      accessorKey: 'warehouse',
      header: 'Point of Entry',
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5 text-[10px] font-black uppercase text-slate-400 tracking-tighter">
          <Warehouse size={11} />
          {row.original.warehouse}
        </div>
      ),
    },
    {
      accessorKey: 'items_received',
      header: 'Volume',
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-slate-600">
          <Package size={12} className="text-slate-400" />
          {row.original.items_received.toLocaleString()} Units
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Lifecycle',
      cell: ({ row }) => {
        const statusMap: any = {
          PENDING_QA: { label: 'QA In-Progress', color: 'bg-amber-100 text-amber-600', icon: ShieldEllipsis },
          VERIFIED: { label: 'In Stock', color: 'bg-emerald-100 text-emerald-600', icon: CheckCircle2 },
          REJECTED: { label: 'Rejected', color: 'bg-red-100 text-red-600', icon: Truck },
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
        title="Goods Received Notes (GRN)" 
        description="Acknowledge and inspect physical arrivals from suppliers. Automatically increments inventory levels upon verification."
        breadcrumbs={[
          { label: 'Procurement', href: '/procurement' },
          { label: 'GRN' }
        ]}
        actions={
          <button 
            onClick={handleCreate}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:scale-105 active:scale-95 transition-all"
          >
            <Plus size={18} /> Direct Receipt
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 flex items-center gap-6">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 flex items-center justify-center">
            <Truck size={28} />
          </div>
          <div>
            <div className="text-2xl font-black font-mono">12</div>
            <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Inbound Today</div>
          </div>
        </div>

        <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 flex items-center gap-6">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/30 text-amber-600 flex items-center justify-center">
            <ShieldEllipsis size={28} />
          </div>
          <div>
            <div className="text-2xl font-black font-mono">04</div>
            <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Pending QA</div>
          </div>
        </div>

        <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 flex items-center gap-6">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 size={28} />
          </div>
          <div>
            <div className="text-2xl font-black font-mono">156</div>
            <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Verified Receipts</div>
          </div>
        </div>
      </div>

      <DataTable 
        columns={columns} 
        data={grns} 
      />

      <GoodsReceiveForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedGRN}
        onSubmit={handleFormSubmit}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Void Goods Receipt?"
        message={`Warning: deleting '${selectedGRN?.grn_number}' will remove the received quantity from warehouse stock and mark the PO as incomplete. This is a critical audit event.`}
      />
    </div>
  );
}
