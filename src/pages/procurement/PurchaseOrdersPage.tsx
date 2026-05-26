import React, { useState } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Plus, FileText, ShoppingCart, Eye, Printer, Send, TrendingUp, Clock, AlertCircle, ShoppingBag } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';

interface PurchaseOrder {
  id: number;
  po_number: string;
  vendor_name: string;
  vendor_id?: string;
  date: string;
  total_amount: number;
  status: 'DRAFT' | 'PENDING' | 'ORDERED' | 'RECEIVED' | 'CANCELLED';
  branch: string;
  items?: any[];
}

const DUMMY_POS: PurchaseOrder[] = [
  { id: 1, po_number: 'PO-2024-001', vendor_name: 'TechFlow Solutions', vendor_id: '1', date: '2024-05-10', total_amount: 12500, status: 'ORDERED', branch: 'Karachi HQ', items: [{ item_id: '1', quantity: 25, price: 500 }] },
  { id: 2, po_number: 'PO-2024-002', vendor_name: 'Global Logics', vendor_id: '2', date: '2024-05-12', total_amount: 8400, status: 'DRAFT', branch: 'Islamabad Branch', items: [{ item_id: '2', quantity: 120, price: 70 }] },
  { id: 3, po_number: 'PO-2024-003', vendor_name: 'Paper & Co', vendor_id: '3', date: '2024-05-15', total_amount: 2100, status: 'RECEIVED', branch: 'Karachi HQ', items: [{ item_id: '1', quantity: 5, price: 420 }] },
  { id: 4, po_number: 'PO-2024-004', vendor_name: 'TechFlow Solutions', vendor_id: '1', date: '2024-05-16', total_amount: 45000, status: 'PENDING', branch: 'Lahore Mini', items: [{ item_id: '2', quantity: 500, price: 90 }] },
];

import { PurchaseOrderForm } from '../../components/modules/procurement/PurchaseOrderForm';

export default function PurchaseOrdersPage() {
  const [pos, setPos] = useState<PurchaseOrder[]>(DUMMY_POS);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | undefined>(undefined);

  const handleCreate = () => {
    setSelectedPO(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (po: PurchaseOrder) => {
    setSelectedPO(po);
    setIsFormOpen(true);
  };

  const handleView = (po: PurchaseOrder) => {
    setSelectedPO(po);
    setIsViewOpen(true);
  };

  const handlePrint = (po: PurchaseOrder) => {
    toast.success(`Printing Purchase Order ${po.po_number}...`);
    // In a real app we would trigger a print stylesheet or open a PDF
    setTimeout(() => {
      window.print();
    }, 500);
  };

  const handleDeleteTrigger = (po: PurchaseOrder) => {
    setSelectedPO(po);
    setIsDeleteOpen(true);
  };

  const confirmDelete = () => {
    setPos(prev => prev.filter(p => p.id !== selectedPO?.id));
    toast.success('Purchase order cancelled');
    setIsDeleteOpen(false);
  };

  const handleFormSubmit = (data: any) => {
    const total_amount = data.items.reduce((acc: number, item: any) => acc + (item.quantity * item.price), 0);
    const vendor_name = data.vendor_id === '1' ? 'TechFlow Solutions' : data.vendor_id === '2' ? 'Global Logics' : 'Paper & Co';

    if (selectedPO) {
      setPos(prev => prev.map(p => p.id === selectedPO.id ? { ...p, ...data, vendor_name, total_amount } : p));
      toast.success('Purchase order updated');
    } else {
      const newPO = {
        ...data,
        id: Math.max(...pos.map(p => p.id)) + 1,
        vendor_name,
        total_amount,
        status: 'DRAFT',
      };
      setPos(prev => [newPO, ...prev]);
      toast.success('New purchase order drafted');
    }
    setIsFormOpen(false);
  };

  const columns: ColumnDef<PurchaseOrder>[] = [
    {
      accessorKey: 'po_number',
      header: 'Reference #',
      cell: ({ row }) => (
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center text-orange-600 border border-orange-100 dark:border-orange-900/30 shadow-sm group-hover:scale-110 transition-transform">
            <ShoppingCart size={22} />
          </div>
          <div>
            <div className="font-black text-slate-900 dark:text-white leading-tight text-lg tracking-tight group-hover:text-primary transition-colors">{row.original.po_number}</div>
            <div className="flex items-center gap-2 mt-0.5">
               <Clock size={10} className="text-slate-400" />
               <span className="text-[10px] font-mono font-black text-slate-400 uppercase tracking-widest">{row.original.date}</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'vendor_name',
      header: 'Vendor / Entity',
      cell: ({ row }) => (
        <div className="font-black text-sm text-slate-700 dark:text-slate-300 tracking-tight">
          {row.original.vendor_name}
        </div>
      ),
    },
    {
      accessorKey: 'branch',
      header: 'Fulfillment Branch',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
           <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
           <span className="text-xs font-black uppercase text-slate-500 tracking-tighter">
             {row.original.branch}
           </span>
        </div>
      ),
    },
    {
      accessorKey: 'total_amount',
      header: 'Net Value',
      cell: ({ row }) => (
        <div className="flex flex-col">
          <div className="font-mono font-black text-sm text-slate-900 dark:text-white leading-none">
            ${row.original.total_amount.toLocaleString()}
          </div>
          <span className="text-[9px] font-black uppercase text-slate-400 mt-1 leading-none tracking-widest">USD CURRENCY</span>
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Workflow Stage',
      cell: ({ row }) => {
        const statusMap: any = {
          DRAFT: { label: 'Draft', color: 'bg-slate-50 text-slate-500 shadow-slate-200/50' },
          PENDING: { label: 'Awaiting Sign', color: 'bg-amber-50 text-amber-600 shadow-amber-200/50' },
          ORDERED: { label: 'In Transit', color: 'bg-blue-50 text-blue-600 shadow-blue-200/50' },
          RECEIVED: { label: 'Docked', color: 'bg-emerald-50 text-emerald-600 shadow-emerald-200/50' },
          CANCELLED: { label: 'Nullified', color: 'bg-rose-50 text-rose-600 shadow-rose-200/50' },
        };
        const config = statusMap[row.original.status];
        return (
          <div className={cn("px-3 py-1.5 rounded-xl flex items-center gap-2 w-fit shadow-sm border border-transparent", config.color)}>
             <div className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
             <span className="text-[10px] font-black uppercase tracking-widest leading-none">
                {config.label}
             </span>
          </div>
        );
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
          <button 
            title="View Details"
            onClick={() => handleView(row.original)}
            className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-primary rounded-xl transition-all shadow-sm group/btn"
          >
            <Eye size={18} className="group-hover/btn:scale-110 transition-transform" />
          </button>
          <button 
            onClick={() => handleEdit(row.original)}
            className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-primary rounded-xl transition-all shadow-sm group/btn"
          >
            <Edit2 size={18} className="group-hover/btn:scale-110 transition-transform" />
          </button>
          <button 
            title="Print Order"
            onClick={() => window.print()}
            className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-secondary rounded-xl transition-all shadow-sm group/btn"
          >
            <Printer size={18} className="group-hover/btn:scale-110 transition-transform" />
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
        title="Procurement Hub" 
        description="Initiate and track stock purchase requests sent to suppliers. Managed approved orders and monitor fulfillment status."
        breadcrumbs={[
          { label: 'Procurement', href: '/procurement' },
          { label: 'Purchase Orders' }
        ]}
        actions={
          <div className="flex items-center gap-3">
            <button 
              className="hidden lg:flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-2xl text-sm font-black hover:bg-slate-50 transition-all shadow-sm"
            >
              <Send size={18} className="text-primary" /> Bulk Dispatch
            </button>
            <button 
              onClick={handleCreate}
              className="flex items-center gap-2 px-6 py-3 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-2xl text-sm font-black shadow-2xl shadow-slate-900/20 hover:scale-105 active:scale-95 transition-all"
            >
              <Plus size={20} /> Deploy Request
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Unsigned Drafts', val: '02', icon: FileText, color: 'text-slate-400' },
          { label: 'Active Pipeline', val: '08', icon: ShoppingBag, color: 'text-blue-500' },
          { label: 'Opex Injection', val: '$120k', icon: TrendingUp, color: 'text-emerald-500' },
          { label: 'Risk Deliveries', val: '01', icon: AlertCircle, color: 'text-rose-500' },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm group hover:border-primary/20 transition-all hover:shadow-xl hover:shadow-slate-200/50 dark:hover:shadow-none relative overflow-hidden"
          >
             <div className="flex items-center justify-between mb-4">
               <div className={cn("w-10 h-10 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center transition-transform group-hover:scale-110", stat.color)}>
                  <stat.icon size={20} />
               </div>
               <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Live Telemetry</span>
             </div>
             <div className="text-3xl font-black font-mono leading-none tracking-tighter mb-1">{stat.val}</div>
             <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">{stat.label}</div>
             <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-slate-50 dark:bg-white/5 rounded-full blur-xl group-hover:scale-150 transition-transform" />
          </motion.div>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-2xl shadow-slate-200/40 dark:shadow-none overflow-hidden group">
        <DataTable 
          columns={columns} 
          data={pos} 
        />
      </div>

      <PurchaseOrderForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedPO}
        onSubmit={handleFormSubmit}
      />

      <PurchaseOrderForm 
        isOpen={isViewOpen}
        onClose={() => setIsViewOpen(false)}
        initialData={selectedPO}
        isReadOnly={true}
        onSubmit={() => {}}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Cancel Purchase Order?"
        message={`Are you sure you want to cancel '${selectedPO?.po_number}'? This cannot be undone once confirmed.`}
      />
    </div>
  );
}
