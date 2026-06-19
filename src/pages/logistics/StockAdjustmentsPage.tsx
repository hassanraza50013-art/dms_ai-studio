import React, { useState } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Plus, Scale, PackageCheck, Warehouse, Activity, CheckCircle2, XCircle } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';

interface StockAdjustment {
  id: number;
  adjustment_number: string;
  warehouse: string;
  date: string;
  reason: 'DAMAGE' | 'EXPIRY' | 'THEFT' | 'STOCK_TAKE' | 'OTHER';
  items_count: number;
  impact_value: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

const DUMMY_ADJUSTMENTS: StockAdjustment[] = [
  { id: 1, adjustment_number: 'ADJ-2024-001', warehouse: 'Karachi HQ Main', date: '2024-05-24', reason: 'STOCK_TAKE', items_count: 12, impact_value: -1500, status: 'APPROVED' },
  { id: 2, adjustment_number: 'ADJ-2024-002', warehouse: 'Lahore Mini Store', date: '2024-05-25', reason: 'DAMAGE', items_count: 4, impact_value: -850, status: 'PENDING' },
  { id: 3, adjustment_number: 'ADJ-2024-003', warehouse: 'Quetta Hub', date: '2024-05-26', reason: 'OTHER', items_count: 2, impact_value: 450, status: 'REJECTED' },
];

import { StockAdjustmentForm } from '../../components/modules/logistics/StockAdjustmentForm';

export default function StockAdjustmentsPage() {
  const [adjustments, setAdjustments] = useState<StockAdjustment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [selectedAdj, setSelectedAdj] = useState<StockAdjustment | undefined>(undefined);

  const fetchAdjustments = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/logistics/stock-adjustments');
      setAdjustments(response.data.data || response.data);
    } catch (error) {
      console.error('Failed to fetch stock adjustments:', error);
      toast.error('Failed to load adjustments');
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    fetchAdjustments();
  }, []);

  const handleCreate = () => {
    setSelectedAdj(undefined);
    setIsReadOnly(false);
    setIsFormOpen(true);
  };

  const handleEdit = (adj: StockAdjustment) => {
    setSelectedAdj(adj);
    setIsReadOnly(false);
    setIsFormOpen(true);
  };

  const handleView = (adj: StockAdjustment) => {
    setSelectedAdj(adj);
    setIsReadOnly(true);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (adj: StockAdjustment) => {
    setSelectedAdj(adj);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedAdj) return;
    try {
      await api.delete(`/logistics/stock-adjustments/${selectedAdj.id}`);
      toast.success('Adjustment record purged from system logs');
      fetchAdjustments();
    } catch (error) {
      console.error('Delete adjustment failed:', error);
      toast.error('Failed to remove adjustment record');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const handleFormSubmit = async (data: any) => {
    const totalImpact = data.items?.reduce((acc: number, cur: any) => acc + (cur.variance * cur.unit_cost), 0) || 0;
    const payload = {
      ...data,
      items_count: data.items?.length || 0,
      impact_value: totalImpact
    };

    try {
      if (selectedAdj) {
        await api.put(`/logistics/stock-adjustments/${selectedAdj.id}`, payload);
        toast.success('Stock adjustment updated');
      } else {
        await api.post('/logistics/stock-adjustments', payload);
        toast.success('New stock adjustment created');
      }
      fetchAdjustments();
      setIsFormOpen(false);
    } catch (error) {
      
      toast.error('Failed to save adjustment');
    }
  };

  const columns: ColumnDef<StockAdjustment>[] = [
    {
      accessorKey: 'adjustment_number',
      header: 'Adjustment ID',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center text-orange-600 border border-orange-100 dark:border-orange-900/30">
            <Scale size={18} />
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-white leading-tight">{row.original.adjustment_number}</div>
            <div className="text-[10px] font-mono text-slate-400 mt-0.5">{row.original.date}</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'warehouse',
      header: 'Location',
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-400">
          <Warehouse size={12} className="text-slate-400" />
          {row.original.warehouse}
        </div>
      ),
    },
    {
      accessorKey: 'reason',
      header: 'Adjustment Case',
      cell: ({ row }) => (
        <div className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-black text-[10px] uppercase text-slate-500 tracking-tighter inline-block">
          {row.original.reason.replace('_', ' ')}
        </div>
      ),
    },
    {
      accessorKey: 'impact',
      header: 'Variance',
      cell: ({ row }) => (
        <div className="flex flex-col">
          <div className="flex items-center gap-1 font-mono text-xs font-bold">
            <PackageCheck size={12} className="text-slate-400" /> {row.original.items_count} Units
          </div>
          <div className={`text-[10px] font-bold ${row.original.impact_value < 0 ? 'text-red-500' : 'text-emerald-500'}`}>
            {row.original.impact_value < 0 ? '-' : '+'}${Math.abs(row.original.impact_value)?.toLocaleString()}
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Approval State',
      cell: ({ row }) => {
        const statusMap: any = {
          PENDING: { label: 'Awaiting Review', color: 'bg-amber-100 text-amber-600', icon: Activity },
          APPROVED: { label: 'Verified', color: 'bg-emerald-100 text-emerald-600', icon: CheckCircle2 },
          REJECTED: { label: 'Discarded', color: 'bg-red-100 text-red-600', icon: XCircle },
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
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <button 
            onClick={() => handleView(row.original)}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-primary rounded-lg transition-all"
          >
            <Activity size={16} />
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
        title="Stock Adjustments" 
        description="Correct and reconcile physical inventory levels. Track damage, shrinkage, and warehouse audit findings."
        breadcrumbs={[
          { label: 'Logistics', href: '/logistics' },
          { label: 'Adjustments' }
        ]}
        actions={
          <button 
            onClick={handleCreate}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:scale-105 active:scale-95 transition-all"
          >
            <Plus size={18} /> New Adjustment
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Shrinkage', val: '$2,350', icon: PackageCheck, color: 'text-red-500' },
          { label: 'Audits Completed', val: '24', icon: CheckCircle2, color: 'text-emerald-500' },
          { label: 'Pending Review', val: '08', icon: Activity, color: 'text-amber-500' },
          { label: 'Inventory Health', val: '98.2%', icon: Scale, color: 'text-blue-500' },
        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
             <div className="flex items-center gap-2 mb-2">
               <stat.icon size={16} className={stat.color} />
               <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">{stat.label}</span>
             </div>
             <div className="text-xl font-black font-mono leading-tight">{stat.val}</div>
          </div>
        ))}
      </div>

      <DataTable 
        columns={columns} 
        data={adjustments} 
      />

      <StockAdjustmentForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedAdj}
        onSubmit={handleFormSubmit}
        isReadOnly={isReadOnly}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Wipe Adjustment History?"
        message={`Warning: removing '${selectedAdj?.adjustment_number}' will hide the audit trail for this specific stock deviation. Accounting records may still persist.`}
      />
    </div>
  );
}
