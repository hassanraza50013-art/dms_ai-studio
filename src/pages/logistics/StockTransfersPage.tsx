import React, { useState } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Plus, MoveHorizontal, ArrowRightLeft, Boxes, Warehouse, Clock, CheckCircle2, Navigation, TrendingUp, ShieldCheck } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';
import { cn } from '../../lib/utils';
import { motion } from 'motion/react';

interface StockTransfer {
  id: number;
  transfer_number: string;
  from_warehouse: string;
  to_warehouse: string;
  date: string;
  items_count: number;
  status: 'DRAFT' | 'IN_TRANSIT' | 'COMPLETED' | 'CANCELLED';
}

const DUMMY_TRANSFERS: StockTransfer[] = [
  { id: 1, transfer_number: 'ST-2024-001', from_warehouse: 'Karachi HQ Main', to_warehouse: 'Islamabad Regional', date: '2024-05-22', items_count: 24, status: 'COMPLETED' },
  { id: 2, transfer_number: 'ST-2024-002', from_warehouse: 'Karachi HQ Main', to_warehouse: 'Lahore Mini Store', date: '2024-05-23', items_count: 120, status: 'IN_TRANSIT' },
  { id: 3, transfer_number: 'ST-2024-003', from_warehouse: 'Quetta Hub', to_warehouse: 'Karachi HQ Main', date: '2024-05-24', items_count: 5, status: 'DRAFT' },
];

import { StockTransferForm } from '../../components/modules/logistics/StockTransferForm';

export default function StockTransfersPage() {
  const [transfers, setTransfers] = useState<StockTransfer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [selectedTransfer, setSelectedTransfer] = useState<StockTransfer | undefined>(undefined);

  const fetchTransfers = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/transfer-orders');
      setTransfers(response.data.data || response.data);
    } catch (error) {
      console.error('Failed to fetch transfers:', error);
      toast.error('Failed to load stock transfers');
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    fetchTransfers();
  }, []);

  const handleCreate = () => {
    setSelectedTransfer(undefined);
    setIsReadOnly(false);
    setIsFormOpen(true);
  };

  const handleEdit = (transfer: StockTransfer) => {
    setSelectedTransfer(transfer);
    setIsReadOnly(false);
    setIsFormOpen(true);
  };

  const handleView = (transfer: StockTransfer) => {
    setSelectedTransfer(transfer);
    setIsReadOnly(true);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (transfer: StockTransfer) => {
    setSelectedTransfer(transfer);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedTransfer) return;
    try {
      await api.delete(`/transfer-orders/${selectedTransfer.id}`);
      toast.success('Stock transfer process terminaled');
      fetchTransfers();
    } catch (error) {
      console.error('Delete transfer failed:', error);
      toast.error('Failed to remove transfer record');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const handleFormSubmit = async (data: any) => {
    const payload = { ...data, items_count: data.items?.length || 0 };
    try {
      if (selectedTransfer) {
        await api.put(`/transfer-orders/${selectedTransfer.id}`, payload);
        toast.success('Stock transfer updated');
      } else {
        await api.post('/transfer-orders', payload);
        toast.success('New stock transfer created');
      }
      fetchTransfers();
      setIsFormOpen(false);
    } catch (error) {
      
      toast.error('Failed to save transfer');
    }
  };

  const columns: ColumnDef<StockTransfer>[] = [
    {
      accessorKey: 'transfer_number',
      header: 'Tactical Ref',
      cell: ({ row }) => (
        <div className="flex items-center gap-4 group">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600 border border-indigo-100 dark:border-indigo-900/30 shadow-sm group-hover:scale-110 transition-transform">
            <MoveHorizontal size={24} />
          </div>
          <div>
            <div className="font-black text-slate-900 dark:text-white leading-tight text-lg tracking-tight group-hover:text-primary transition-colors">{row.original.transfer_number}</div>
            <div className="flex items-center gap-2 mt-1">
               <Clock size={10} className="text-slate-400" />
               <span className="text-[10px] font-mono font-black text-slate-400 uppercase tracking-widest leading-none">{row.original.date}</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'route',
      header: 'Logistics Pipeline',
      cell: ({ row }) => (
        <div className="flex items-center gap-6 py-2">
          <div className="flex flex-col text-right">
             <div className="text-[9px] font-black uppercase text-slate-300 tracking-[0.2em] mb-1 leading-none">Origin</div>
             <div className="text-sm font-black text-slate-700 dark:text-slate-300 tracking-tight leading-none whitespace-nowrap">{row.original.from_warehouse}</div>
          </div>
          <div className="relative flex items-center justify-center px-4">
             <div className="absolute w-full h-[1px] bg-slate-100 dark:bg-slate-800" />
             <div className="relative z-10 w-8 h-8 rounded-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center shadow-sm">
                <Navigation size={12} className="text-primary rotate-90" />
             </div>
          </div>
          <div className="flex flex-col">
             <div className="text-[9px] font-black uppercase text-slate-300 tracking-[0.2em] mb-1 leading-none">Target</div>
             <div className="text-sm font-black text-slate-700 dark:text-slate-300 tracking-tight leading-none whitespace-nowrap">{row.original.to_warehouse}</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'items_count',
      header: 'Payload Net',
      cell: ({ row }) => (
        <div className="flex flex-col">
          <div className="flex items-center gap-2 font-mono text-sm font-black text-slate-900 dark:text-white leading-none">
            <Boxes size={14} className="text-primary" /> {row.original.items_count} SKU SETS
          </div>
          <p className="text-[9px] font-black uppercase text-slate-400 mt-1 leading-none tracking-widest">Inventory Weight Class: A</p>
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Trajectory',
      cell: ({ row }) => {
        const statusMap: any = {
          DRAFT: { label: 'Assigned', color: 'bg-slate-50 text-slate-500 shadow-slate-200/50', icon: Clock },
          IN_TRANSIT: { label: 'In Transit', color: 'bg-blue-50 text-blue-600 shadow-blue-200/50', icon: MoveHorizontal },
          COMPLETED: { label: 'Resolved', color: 'bg-emerald-50 text-emerald-600 shadow-emerald-200/50', icon: CheckCircle2 },
          CANCELLED: { label: 'Nullified', color: 'bg-rose-50 text-rose-600 shadow-rose-200/50', icon: Trash2 },
        };
        const config = statusMap[row.original.status];
        const Icon = config.icon;
        return (
          <div className={cn("px-3 py-1.5 rounded-xl flex items-center gap-2 w-fit shadow-sm border border-transparent", config.color)}>
             <Icon size={12} className="shrink-0" />
             <span className="text-[10px] font-black uppercase tracking-widest leading-none">
                {config.label}
             </span>
          </div>
        );
      },
    },
    {
      id: 'actions',
      header: 'Control',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <button 
            title="Trace Payload"
            onClick={() => handleView(row.original)}
            className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-primary rounded-xl transition-all shadow-sm group/btn"
          >
            <Boxes size={18} className="group-hover/btn:scale-110 transition-transform" />
          </button>
          <button 
            onClick={() => handleEdit(row.original)}
            className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-primary rounded-xl transition-all shadow-sm group/btn"
          >
            <Edit2 size={18} className="group-hover/btn:scale-110 transition-transform" />
          </button>
          <button 
            onClick={() => handleDeleteTrigger(row.original)}
            className="p-2.5 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-400 hover:text-rose-600 rounded-xl transition-all shadow-sm group/btn"
          >
            <Trash2 size={18} className="group-hover/btn:scale-110 transition-transform" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Tactical Transfers" 
        description="Synchronize inventory assets across multi-sector branch warehouses to optimize localized fulfillment speed."
        breadcrumbs={[
          { label: 'Logistics', href: '/logistics' },
          { label: 'Transfers' }
        ]}
        actions={
          <button 
            onClick={handleCreate}
            className="flex items-center gap-3 px-6 py-3 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-2xl text-sm font-black shadow-2xl shadow-slate-900/20 hover:scale-105 active:scale-95 transition-all"
          >
            <Plus size={20} /> Deploy Transfer
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Active Supply Lines', val: '12', icon: Warehouse, color: 'text-blue-500' },
          { label: 'Active Transit', val: '08', icon: MoveHorizontal, color: 'text-indigo-500' },
          { label: 'Asset Throughput', val: '145', icon: CheckCircle2, color: 'text-emerald-500' },
          { label: 'Efficiency Index', val: '98.4%', icon: TrendingUp, color: 'text-amber-500' },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm relative group overflow-hidden"
          >
             <div className="flex items-center justify-between mb-4">
                <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center bg-slate-50 dark:bg-slate-800 transition-transform group-hover:scale-110", stat.color)}>
                  <stat.icon size={24} />
                </div>
                <div className="text-[10px] font-black text-emerald-500 uppercase tracking-widest bg-emerald-50 px-2 py-0.5 rounded-full shadow-sm flex items-center gap-1">
                   <ShieldCheck size={10} /> Sync
                </div>
             </div>
             <div className="text-3xl font-black font-mono leading-none mb-1 tracking-tighter">{stat.val}</div>
             <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest leading-none">{stat.label}</div>
             <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-slate-50 dark:bg-white/5 rounded-full blur-xl group-hover:scale-150 transition-transform" />
          </motion.div>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden pb-4">
        <DataTable 
          columns={columns} 
          data={transfers} 
        />
      </div>

      <StockTransferForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedTransfer}
        onSubmit={handleFormSubmit}
        isReadOnly={isReadOnly}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Abort Stock Transfer?"
        message={`Warning: cancelling '${selectedTransfer?.transfer_number}' will release the reserved stock back to '${selectedTransfer?.from_warehouse}'. This cannot be reversed.`}
      />
    </div>
  );
}
