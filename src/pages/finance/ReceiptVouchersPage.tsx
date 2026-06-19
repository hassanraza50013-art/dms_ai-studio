import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { ReceiptVoucherForm } from '../../components/modules/finance/ReceiptVoucherForm';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Plus, FileText, BadgeDollarSign, Wallet, ArrowDownLeft, Printer } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';

interface ReceiptVoucher {
  id: number;
  voucher_number: string;
  partner_name: string;
  amount: number;
  date: string;
  payment_method: string;
  status: 'POSTED' | 'DRAFT' | 'VOID';
}

const DUMMY_VOUCHERS: ReceiptVoucher[] = [
  { id: 1, voucher_number: 'RV-2024-001', partner_name: 'Metro Wholesale', amount: 45000, date: '2024-05-25', payment_method: 'BANK_TRANSFER', status: 'POSTED' },
  { id: 2, voucher_number: 'RV-2024-002', partner_name: 'SuperMart Retail', amount: 12000, date: '2024-05-26', payment_method: 'CASH', status: 'POSTED' },
  { id: 3, voucher_number: 'RV-2024-003', partner_name: 'Individual Buyer A', amount: 850, date: '2024-05-26', payment_method: 'OTHER', status: 'DRAFT' },
];

const DUMMY_PARTNERS = [
  { id: '1', name: 'Metro Wholesale' },
  { id: '2', name: 'SuperMart Retail' },
  { id: '3', name: 'Individual Buyer A' },
];

export default function ReceiptVouchersPage() {
  const [vouchers, setVouchers] = useState<ReceiptVoucher[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState<ReceiptVoucher | undefined>(undefined);

  const fetchVouchers = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/accounts/receipts');
      setVouchers(response.data.data || response.data);
    } catch (error) {
      console.error('Failed to fetch receipt vouchers:', error);
      toast.error('Failed to load receipt vouchers');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVouchers();
  }, []);

  const handleCreate = () => {
    setSelectedVoucher(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (voucher: ReceiptVoucher) => {
    setSelectedVoucher(voucher);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (voucher: ReceiptVoucher) => {
    setSelectedVoucher(voucher);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedVoucher) return;
    try {
      await api.delete(`/accounts/receipts/${selectedVoucher.id}`);
      toast.success('Voucher voided. Financial ledger updated.');
      fetchVouchers();
    } catch (error) {
      console.error('Delete voucher failed:', error);
      toast.error('Failed to void receipt voucher');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const handleFormSubmit = async (data: any) => {
    try {
      if (selectedVoucher) {
        await api.put(`/accounts/receipts/${selectedVoucher.id}`, data);
        toast.success('Voucher updated successfully');
      } else {
        await api.post('/accounts/receipts', data);
        toast.success('Cash receipt posted to ledger');
      }
      fetchVouchers();
      setIsFormOpen(false);
    } catch (error) {
      
      toast.error('Failed to save receipt voucher');
    }
  };

  const columns: ColumnDef<ReceiptVoucher>[] = [
    {
      accessorKey: 'voucher_number',
      header: 'Voucher Ref',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600 border border-emerald-100 dark:border-emerald-900/30">
            <ArrowDownLeft size={18} />
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-white leading-tight">{row.original.voucher_number}</div>
            <div className="text-[10px] font-mono text-slate-400 mt-0.5">{row.original.date}</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'partner_name',
      header: 'Paid By / Client',
      cell: ({ row }) => (
        <div className="font-bold text-sm text-slate-700 dark:text-slate-300">
          {row.original.partner_name}
        </div>
      ),
    },
    {
      accessorKey: 'payment_method',
      header: 'Mode',
      cell: ({ row }) => (
        <div className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-bold text-[10px] uppercase text-slate-500 tracking-wider inline-block">
          {row.original.payment_method.replace('_', ' ')}
        </div>
      ),
    },
    {
      accessorKey: 'amount',
      header: 'Value',
      cell: ({ row }) => (
        <div className="font-mono font-bold text-sm text-emerald-600 dark:text-emerald-400">
          +${row.original.amount?.toLocaleString()}
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Ledger State',
      cell: ({ row }) => {
        const statusMap: any = {
          POSTED: { label: 'Posted', color: 'bg-emerald-100 text-emerald-600' },
          DRAFT: { label: 'Draft', color: 'bg-slate-100 text-slate-600' },
          VOID: { label: 'Voided', color: 'bg-red-100 text-red-600' },
        };
        const config = statusMap[row.original.status];
        return (
          <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${config.color}`}>
            {config.label}
          </span>
        );
      },
    },
    {
      id: 'actions',
      header: 'Control',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <button 
            title="Print Receipt"
            onClick={() => window.print()}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-secondary rounded-lg transition-all"
          >
            <Printer size={16} />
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
        title="Receipt Vouchers" 
        description="Record and manage all incoming payments from customers and other business partners. Automatic ledger synchronization."
        breadcrumbs={[
          { label: 'Finance', href: '/finance' },
          { label: 'Receipt Vouchers' }
        ]}
        actions={
          <button 
            onClick={handleCreate}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:scale-105 active:scale-95 transition-all"
          >
            <Plus size={18} /> Record Receipt
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Monthly Inflow', val: '$58,400', icon: BadgeDollarSign, color: 'text-emerald-500' },
          { label: 'Pending Deposits', val: '$4,200', icon: Wallet, color: 'text-amber-500' },
          { label: 'Cleared Vouchers', val: '142', icon: FileText, color: 'text-blue-500' },
          { label: 'Voided Trans.', val: '02', icon: Trash2, color: 'text-danger' },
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
        data={vouchers} 
      />

      <ReceiptVoucherForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedVoucher ? {
          partner_id: DUMMY_PARTNERS.find(p => p.name === selectedVoucher.partner_name)?.id || selectedVoucher.partner_name,
          amount: selectedVoucher.amount,
          date: selectedVoucher.date,
          payment_method: selectedVoucher.payment_method,
        } : undefined}
        onSubmit={handleFormSubmit}
        partners={DUMMY_PARTNERS}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Void Financial Voucher?"
        message={`Warning: voiding '${selectedVoucher?.voucher_number}' will reverse its impact on current assets and partner balances. Financial history will be preserved as VOID.`}
      />
    </div>
  );
}
