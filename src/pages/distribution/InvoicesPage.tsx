import React, { useState } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Plus, FileText, User, DollarSign, Calendar, CheckCircle2, Clock, AlertCircle, Printer, Download, Search, Filter, TrendingDown, Eye } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';

interface Invoice {
  id: number;
  invoice_number: string;
  order_reference: string;
  customer: string;
  date: string;
  due_date: string;
  total_amount: number;
  paid_amount: number;
  status: 'PAID' | 'PARTIAL' | 'UNPAID' | 'OVERDUE' | 'VOID';
}

const DUMMY_INVOICES: Invoice[] = [
  { id: 1, invoice_number: 'INV-2024-001', order_reference: 'SO-2024-008', customer: 'Metro Wholesale', date: '2024-05-20', due_date: '2024-06-20', total_amount: 15400, paid_amount: 15400, status: 'PAID' },
  { id: 2, invoice_number: 'INV-2024-002', order_reference: 'SO-2024-012', customer: 'SuperMart Retail', date: '2024-05-22', due_date: '2024-06-22', total_amount: 8200, paid_amount: 4000, status: 'PARTIAL' },
  { id: 3, invoice_number: 'INV-2024-003', order_reference: 'SO-2024-015', customer: 'Urban Mart', date: '2024-05-25', due_date: '2024-06-15', total_amount: 1200, paid_amount: 0, status: 'UNPAID' },
  { id: 4, invoice_number: 'INV-2024-004', order_reference: 'SO-2024-002', customer: 'Zeeshan Traders', date: '2024-05-01', due_date: '2024-05-15', total_amount: 5500, paid_amount: 0, status: 'OVERDUE' },
];

import { InvoiceForm } from '../../components/modules/distribution/InvoiceForm';

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>(DUMMY_INVOICES);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');

  const handleCreate = () => {
    setSelectedInvoice(undefined);
    setIsReadOnly(false);
    setIsFormOpen(true);
  };

  const handleEdit = (inv: Invoice) => {
    setSelectedInvoice(inv);
    setIsReadOnly(false);
    setIsFormOpen(true);
  };
  
  const handleView = (inv: Invoice) => {
    setSelectedInvoice(inv);
    setIsReadOnly(true);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (inv: Invoice) => {
    setSelectedInvoice(inv);
    setIsDeleteOpen(true);
  };

  const confirmDelete = () => {
    setInvoices(prev => prev.filter(i => i.id !== selectedInvoice?.id));
    toast.success('Invoice record voided. Financial adjustment logged.');
    setIsDeleteOpen(false);
  };
  
  const handleFormSubmit = (data: any) => {
    if (selectedInvoice) {
      setInvoices(prev => prev.map(i => i.id === selectedInvoice.id ? { ...i, ...data } : i));
      toast.success('Invoice updated successfully');
    } else {
      const newInvoice = {
        ...data,
        id: Math.max(0, ...invoices.map(i => i.id)) + 1
      };
      setInvoices(prev => [newInvoice, ...prev]);
      toast.success('New invoice created');
    }
    setIsFormOpen(false);
  };

  const columns: ColumnDef<Invoice>[] = [
    {
      accessorKey: 'invoice_number',
      header: 'Financial Document',
      cell: ({ row }) => (
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 border border-blue-100 dark:border-blue-900/30 shadow-sm relative group overflow-hidden">
            <FileText size={20} className="group-hover:scale-110 transition-transform" />
            <div className="absolute inset-0 bg-blue-600/5 group-hover:bg-blue-600/10 transition-colors" />
          </div>
          <div>
            <div className="font-black text-slate-900 dark:text-white leading-tight uppercase tracking-tight">{row.original.invoice_number}</div>
            <div className="text-[10px] font-black text-slate-400 mt-1 uppercase tracking-widest leading-none flex items-center gap-1.5 opacity-60">
               <div className="w-1 h-1 rounded-full bg-slate-300" />
               Ref: {row.original.order_reference}
            </div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'customer',
      header: 'Client Account',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm">
             <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${row.original.customer}`} alt="" className="w-full h-full object-cover" />
          </div>
          <div className="text-sm font-black text-slate-700 dark:text-slate-300 tracking-tight uppercase">
            {row.original.customer}
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'date_range',
      header: 'Lifecycle',
      cell: ({ row }) => (
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 font-mono text-[10px] font-black text-slate-400 uppercase tracking-tighter">
            <Calendar size={12} className="opacity-50" />
            Issued: <span className="text-slate-900 dark:text-slate-300">{row.original.date}</span>
          </div>
          <div className="flex items-center gap-2 font-mono text-[10px] font-black text-rose-400 uppercase tracking-tighter">
            <Clock size={12} className="opacity-50" />
            Deadline: <span className="text-rose-600 dark:text-rose-400 font-bold">{row.original.due_date}</span>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'total_amount',
      header: 'Statement Value',
      cell: ({ row }) => {
        const percentPaid = (row.original.paid_amount / row.original.total_amount) * 100;
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-4">
              <div className="font-mono text-base font-black text-slate-900 dark:text-white flex items-center">
                <DollarSign size={14} className="text-slate-400" />
                {row.original.total_amount.toLocaleString()}
              </div>
              <div className="text-[10px] font-black text-slate-400 uppercase opacity-60">USD</div>
            </div>
            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
               <motion.div 
                 initial={{ width: 0 }}
                 animate={{ width: `${percentPaid}%` }}
                 className={cn(
                   "h-full rounded-full transition-all duration-1000",
                   percentPaid === 100 ? "bg-emerald-500" : "bg-primary"
                 )}
               />
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'status',
      header: 'Treasury Status',
      cell: ({ row }) => {
        const statusMap: any = {
           PAID: { label: 'Cleared', color: 'bg-emerald-100 text-emerald-600', dot: 'bg-emerald-500' },
           PARTIAL: { label: 'In Recovery', color: 'bg-blue-100 text-blue-600', dot: 'bg-blue-500' },
           UNPAID: { label: 'Open Account', color: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400' },
           OVERDUE: { label: 'High Risk', color: 'bg-rose-100 text-rose-600', dot: 'bg-rose-500' },
           VOID: { label: 'Annulled', color: 'bg-slate-200 text-slate-500', dot: 'bg-slate-300' },
        };
        const config = statusMap[row.original.status];
        return (
          <div className={cn(
            "px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-2 border border-transparent transition-all",
            config.color
          )}>
            <div className={cn("w-1.5 h-1.5 rounded-full animate-pulse", config.dot)} />
            {config.label}
          </div>
        );
      },
    },
    {
      id: 'actions',
      header: 'Control Hub',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <button 
            title="View Details"
            onClick={() => handleView(row.original)}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl transition-all"
          >
            <Eye size={16} />
          </button>
          <button 
            title="Printer-Ready View"
            onClick={() => window.print()}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl transition-all"
          >
            <Printer size={16} />
          </button>
          <button 
            title="Download PDF"
            onClick={() => window.print()}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-primary rounded-xl transition-all"
          >
            <Download size={16} />
          </button>
          <button 
            onClick={() => handleEdit(row.original)}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-primary rounded-xl transition-all"
          >
            <Edit2 size={16} />
          </button>
          <button 
            onClick={() => handleDeleteTrigger(row.original)}
            className="p-2 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-400 hover:text-rose-600 rounded-xl transition-all"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  const filteredInvoices = invoices.filter(inv => 
    inv.invoice_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
    inv.customer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Treasury Hub" 
        description="Unified financial document center. Manage receivables, aging debt, and automated tax reporting."
        breadcrumbs={[
          { label: 'Distribution', href: '/distribution' },
          { label: 'Invoices' }
        ]}
        actions={
          <div className="flex items-center gap-3">
             <div className="hidden xl:flex items-center gap-6 px-6 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
                <div className="flex flex-col">
                   <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest">Total ARR</span>
                   <span className="text-sm font-black font-mono text-emerald-500">$512K</span>
                </div>
                <div className="w-px h-6 bg-slate-200 dark:bg-slate-800" />
                <div className="flex flex-col">
                   <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest">Growth Rate</span>
                   <span className="text-sm font-black font-mono text-blue-500">+12.4%</span>
                </div>
             </div>

             <button 
               onClick={handleCreate}
               className="flex items-center gap-2 px-8 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-2xl text-sm font-black shadow-xl shadow-slate-900/20 hover:scale-105 active:scale-95 transition-all"
             >
               <Plus size={20} /> Authorize Invoice
             </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Active Receivables', val: '$42,500', icon: DollarSign, change: '+5.2%', color: 'text-blue-500' },
          { label: 'Cleared Today', val: '$8,200', icon: CheckCircle2, change: 'Optimal', color: 'text-emerald-500' },
          { label: 'High Risk Exposure', val: '$5,500', icon: AlertCircle, change: '-2.1%', color: 'text-rose-500' },
          { label: 'Avg Collection Gap', val: '14 Days', icon: Clock, change: 'Target: 10', color: 'text-amber-500' },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm relative group overflow-hidden"
          >
             <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                   <div className={cn("w-10 h-10 rounded-2xl flex items-center justify-center bg-slate-50 dark:bg-slate-800", stat.color)}>
                      <stat.icon size={20} />
                   </div>
                   <div className="text-[9px] font-black uppercase text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                      {stat.change}
                   </div>
                </div>
                <div className="text-3xl font-black font-mono leading-none mb-1 tracking-tighter">{stat.val}</div>
                <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest leading-none">{stat.label}</div>
             </div>
             <div className={cn("absolute -bottom-8 -right-8 w-24 h-24 rounded-full opacity-5 blur-2xl", stat.color.replace('text-', 'bg-'))} />
          </motion.div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
        <div className="relative w-full sm:max-w-md group">
          <Search className="absolute left-4 top-3 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Identity Filter: Invoice # or Client Name..." 
            className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-transparent focus:border-slate-200 dark:focus:border-slate-800 rounded-2xl outline-none focus:ring-4 focus:ring-primary/5 text-sm font-medium transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-3">
           <button className="flex items-center gap-2 px-6 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-500 hover:text-primary transition-all">
              <Filter size={16} /> Filter Accounts
           </button>
           <button className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-2xl text-xs font-black uppercase tracking-widest shadow-lg shadow-slate-900/10 hover:scale-105 transition-all">
              Batch Statement
           </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
        <DataTable 
          columns={columns} 
          data={filteredInvoices} 
        />
      </div>

      <InvoiceForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedInvoice}
        onSubmit={handleFormSubmit}
        isReadOnly={isReadOnly}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Void Sales Invoice?"
        message={`Critical: voiding '${selectedInvoice?.invoice_number}' will reverse all accounting entries and taxes. This should ONLY be used for clerical errors before submission to tax authorities.`}
      />
    </div>
  );
}

