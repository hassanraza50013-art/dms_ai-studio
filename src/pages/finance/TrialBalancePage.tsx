import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { Scale, TrendingUp, TrendingDown, ShieldCheck, Printer, Download, FileSpreadsheet } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';

interface TrialBalanceAccount {
  id: number;
  account_code: string;
  account_name: string;
  classification: 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';
  debit: number;
  credit: number;
}

const DUMMY_TRIAL_BALANCE: TrialBalanceAccount[] = [
  { id: 1, account_code: '1001', account_name: 'Cash - Main Vault', classification: 'ASSET', debit: 85200, credit: 0 },
  { id: 2, account_code: '1005', account_name: 'Bank - Corporate', classification: 'ASSET', debit: 450000, credit: 0 },
  { id: 3, account_code: '1201', account_name: 'Inventory Stock', classification: 'ASSET', debit: 124000, credit: 0 },
  { id: 4, account_code: '2001', account_name: 'Accounts Payable', classification: 'LIABILITY', debit: 0, credit: 32000 },
  { id: 5, account_code: '3001', account_name: 'Equity - General', classification: 'EQUITY', debit: 0, credit: 500000 },
  { id: 6, account_code: '4001', account_name: 'Sales Revenue', classification: 'REVENUE', debit: 0, credit: 154000 },
  { id: 7, account_code: '5001', account_name: 'COGS', classification: 'EXPENSE', debit: 26800, credit: 0 },
];

export default function TrialBalancePage() {
  const [data, setData] = useState<TrialBalanceAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTrialBalance = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/accounts/trial-balance');
      setData(response.data.data || response.data);
    } catch (error) {
      console.error('Failed to fetch trial balance:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTrialBalance();
  }, []);

  const totalDebit = data.reduce((acc, curr) => acc + curr.debit, 0);
  const totalCredit = data.reduce((acc, curr) => acc + curr.credit, 0);
  const isBalanced = totalDebit === totalCredit;

  const columns: ColumnDef<TrialBalanceAccount>[] = [
    {
      accessorKey: 'account_code',
      header: 'Code',
      cell: ({ row }) => <span className="font-mono font-bold text-slate-400">{row.original.account_code}</span>,
    },
    {
      accessorKey: 'account_name',
      header: 'Account Particulars',
      cell: ({ row }) => (
        <div className="flex flex-col">
          <div className="font-bold text-slate-900 dark:text-white">{row.original.account_name}</div>
          <div className="text-[9px] font-black uppercase text-slate-400 tracking-wider font-mono">{row.original.classification}</div>
        </div>
      ),
    },
    {
      accessorKey: 'debit',
      header: 'Debit',
      cell: ({ row }) => (
        <div className="font-mono font-bold text-right pr-4">
          {row.original.debit > 0 ? `$${row.original.debit?.toLocaleString()}` : '-'}
        </div>
      ),
    },
    {
      accessorKey: 'credit',
      header: 'Credit',
      cell: ({ row }) => (
        <div className="font-mono font-bold text-right pr-4">
          {row.original.credit > 0 ? `$${row.original.credit?.toLocaleString()}` : '-'}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Trial Balance" 
        description="Verify accounting mathematical accuracy. This report ensures that total debits equal total credits for the selected fiscal period."
        breadcrumbs={[
          { label: 'Finance', href: '/finance' },
          { label: 'Trial Balance' }
        ]}
        actions={
          <div className="flex items-center gap-2">
             <button className="p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 hover:text-emerald-500 transition-all">
                <FileSpreadsheet size={18} />
             </button>
             <button onClick={() => window.print()} className="p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 hover:text-primary transition-all">
                <Printer size={18} />
             </button>
             <button onClick={() => window.print()} className="px-5 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:scale-105 transition-all">
                Download PDF
             </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <DataTable 
            columns={columns} 
            data={data} 
          />
        </div>

        <div className="space-y-6">
          <div className={`p-8 rounded-[2rem] border-2 border-dashed flex flex-col items-center justify-center gap-4 ${isBalanced ? 'bg-emerald-50/50 dark:bg-emerald-950/10 border-emerald-100 dark:border-emerald-900/30 text-emerald-600' : 'bg-red-50/50 dark:bg-red-950/10 border-red-100 dark:border-red-900/30 text-red-600'}`}>
             <div className={`w-20 h-20 rounded-full flex items-center justify-center shadow-2xl ${isBalanced ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
                <Scale size={40} />
             </div>
             <div className="text-center">
                <div className="text-xl font-black">{isBalanced ? 'Accounts Balanced' : 'Variance Detected'}</div>
                <p className="text-xs font-medium opacity-70">
                  {isBalanced ? 'Ledger mathematical integrity verified.' : 'Discrepancy found between total Dr/Cr values.'}
                </p>
             </div>
             {isBalanced && (
               <div className="flex items-center gap-2 px-4 py-1.5 bg-emerald-100 dark:bg-emerald-900/40 rounded-full text-[10px] font-black uppercase tracking-widest mt-2">
                 <ShieldCheck size={12} /> Audit Passed
               </div>
             )}
          </div>

          <div className="bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-transparent text-slate-900 dark:text-white rounded-[2rem] p-8 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/20">
             <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-8">Summary Totals</h4>
             
             <div className="space-y-8">
               <div className="flex items-center justify-between">
                 <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-slate-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                     <TrendingUp size={16} />
                   </div>
                   <div className="text-xs font-bold text-slate-500 dark:text-slate-400">Total Debit</div>
                 </div>
                 <div className="text-lg font-black font-mono">${totalDebit?.toLocaleString()}</div>
               </div>

               <div className="flex items-center justify-between">
                 <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded-lg bg-red-100 dark:bg-slate-800 flex items-center justify-center text-red-600 dark:text-red-400">
                     <TrendingDown size={16} />
                   </div>
                   <div className="text-xs font-bold text-slate-500 dark:text-slate-400">Total Credit</div>
                 </div>
                 <div className="text-lg font-black font-mono">${totalCredit?.toLocaleString()}</div>
               </div>

               <div className="pt-8 border-t border-slate-200 dark:border-white/5 flex items-center justify-between">
                  <div className="text-xs font-black uppercase text-slate-400 tracking-widest">Net Variance</div>
                  <div className="text-2xl font-black font-mono text-emerald-600 dark:text-emerald-400">${(totalDebit - totalCredit)?.toLocaleString()}</div>
               </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
