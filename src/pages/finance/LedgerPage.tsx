import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { FileText, Search, Filter, ArrowUpRight, ArrowDownLeft, Calendar } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';

interface LedgerEntry {
  id: number;
  date: string;
  account: string;
  description: string;
  reference: string;
  debit: number;
  credit: number;
  balance: number;
}

const DUMMY_LEDGER: LedgerEntry[] = [
  { id: 1, date: '2024-05-25', account: 'Cash Account', description: 'Sale of Electronics', reference: 'INV-2024-001', debit: 4500, credit: 0, balance: 4500 },
  { id: 2, date: '2024-05-25', account: 'Inventory-Stock', description: 'Stock Reduction for Sale', reference: 'INV-2024-001', debit: 0, credit: 3200, balance: 1300 },
  { id: 3, date: '2024-05-26', account: 'Accounts Payable', description: 'Payment to Tech Wholesale', reference: 'PV-2024-001', debit: 32000, credit: 0, balance: -30700 },
  { id: 4, date: '2024-05-26', account: 'Bank - Main', description: 'Outbound Wire to Tech Wholesale', reference: 'PV-2024-001', debit: 0, credit: 32000, balance: -62700 },
];

export default function LedgerPage() {
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchLedger = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/accounts/journals');
      setEntries(response.data.data || response.data);
    } catch (error) {
      console.error('Failed to fetch ledger:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLedger();
  }, []);

  const columns: ColumnDef<LedgerEntry>[] = [
    {
      accessorKey: 'date',
      header: 'Date',
      cell: ({ row }) => (
        <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-500">
          <Calendar size={12} />
          {row.original.date}
        </div>
      ),
    },
    {
      accessorKey: 'account',
      header: 'Chart of Account',
      cell: ({ row }) => (
        <div className="font-bold text-slate-700 dark:text-slate-300">{row.original.account}</div>
      ),
    },
    {
      accessorKey: 'description',
      header: 'Journal Entry Details',
      cell: ({ row }) => (
        <div className="max-w-[200px] truncate text-[10px] text-slate-400 font-medium">
          {row.original.description}
          <div className="text-[9px] font-black uppercase text-primary/60 mt-0.5">{row.original.reference}</div>
        </div>
      ),
    },
    {
      accessorKey: 'debit',
      header: 'Debit (+)',
      cell: ({ row }) => (
        <div className="font-mono font-bold text-emerald-600 text-sm">
          {row.original.debit > 0 ? `+${row.original.debit?.toLocaleString()}` : '-'}
        </div>
      ),
    },
    {
      accessorKey: 'credit',
      header: 'Credit (-)',
      cell: ({ row }) => (
        <div className="font-mono font-bold text-red-600 text-sm">
          {row.original.credit > 0 ? `-${row.original.credit?.toLocaleString()}` : '-'}
        </div>
      ),
    },
    {
      accessorKey: 'balance',
      header: 'Running Balance',
      cell: ({ row }) => (
        <div className="font-mono font-black text-slate-900 dark:text-white text-sm bg-slate-50 dark:bg-slate-950 px-2 py-1 rounded-lg">
          ${row.original.balance?.toLocaleString()}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="General Ledger" 
        description="Comprehensive master record of all financial transactions. The single source of truth for your business accounting."
        breadcrumbs={[
          { label: 'Finance', href: '/finance' },
          { label: 'Ledger' }
        ]}
        actions={
          <div className="flex items-center gap-2">
             <div className="relative">
                <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
                <input placeholder="Search accounts..." className="pl-10 pr-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl outline-none text-sm group" />
             </div>
             <button className="p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 hover:text-primary transition-all">
                <Filter size={18} />
             </button>
             <button className="px-5 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:scale-105 transition-all">
                Export Audit Log
             </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 flex items-center gap-6">
           <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 flex items-center justify-center">
             <ArrowDownLeft size={28} />
           </div>
           <div>
              <div className="text-2xl font-black font-mono">$1.2M</div>
              <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Total Assets</div>
           </div>
        </div>

        <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 flex items-center gap-6">
           <div className="w-14 h-14 rounded-2xl bg-red-50 dark:bg-red-950/30 text-red-600 flex items-center justify-center">
             <ArrowUpRight size={28} />
           </div>
           <div>
              <div className="text-2xl font-black font-mono">$450K</div>
              <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Total Liabilities</div>
           </div>
        </div>
      </div>

      <DataTable 
        columns={columns} 
        data={entries} 
      />
    </div>
  );
}
