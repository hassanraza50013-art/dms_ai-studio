import React, { useState, useMemo } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { TrendingUp, TrendingDown, DollarSign, Calendar, ArrowUpRight, ArrowDownRight, Scale, PieChart as PieIcon, Download, Printer } from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, BarChart, Bar, Cell, Legend 
} from 'recharts';

const PL_DATA = [
  { month: 'Jan', revenue: 120000, expenses: 85000, profit: 35000 },
  { month: 'Feb', revenue: 110000, expenses: 78000, profit: 32000 },
  { month: 'Mar', revenue: 145000, expenses: 92000, profit: 53000 },
  { month: 'Apr', revenue: 132000, expenses: 88000, profit: 44000 },
  { month: 'May', revenue: 168000, expenses: 105000, profit: 63000 },
  { month: 'Jun', revenue: 155000, expenses: 98000, profit: 57000 },
  { month: 'Jul', revenue: 165000, expenses: 101000, profit: 64000 },
  { month: 'Aug', revenue: 172000, expenses: 110000, profit: 62000 },
  { month: 'Sep', revenue: 140000, expenses: 90000, profit: 50000 },
];

const EXPENSE_BREAKDOWN = [
  { name: 'Cost of Goods (COGS)', value: 65000, color: '#6366F1' },
  { name: 'Operations & Rent', value: 12000, color: '#F59E0B' },
  { name: 'Salaries & Payroll', value: 18000, color: '#10B981' },
  { name: 'Marketing', value: 5000, color: '#EC4899' },
  { name: 'Miscellaneous', value: 5000, color: '#94A3B8' },
];

export default function PnLStatementPage() {
  const [dateRange, setDateRange] = useState('Last 6 Months');

  const filteredData = useMemo(() => {
    switch (dateRange) {
      case 'Last 3 Months':
        return PL_DATA.slice(-3);
      case 'Last 6 Months':
        return PL_DATA.slice(-6);
      case 'This Year':
        return PL_DATA;
      default:
        return PL_DATA.slice(-6);
    }
  }, [dateRange]);

  const totalRevenue = filteredData.reduce((acc, curr) => acc + curr.revenue, 0);
  const totalExpenses = filteredData.reduce((acc, curr) => acc + curr.expenses, 0);
  const netProfit = totalRevenue - totalExpenses;
  const profitMargin = (netProfit / totalRevenue) * 100;

  const handleExport = () => {
    const headers = ['Month', 'Revenue', 'Expenses', 'Net Profit'];
    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n"
      + filteredData.map(row => `${row.month},${row.revenue},${row.expenses},${row.profit}`).join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "pnl_statement.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Profit & Loss Statement" 
        description="Comprehensive summary of revenue, costs, and expenses incurred during the specific fiscal period."
        breadcrumbs={[
          { label: 'Reports', href: '/reports' },
          { label: 'P&L Statement' }
        ]}
        actions={
          <div className="flex items-center gap-2">
             <select 
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="Last 3 Months">Last 3 Months</option>
                <option value="Last 6 Months">Last 6 Months</option>
                <option value="This Year">This Year</option>
              </select>
             <button 
                onClick={() => window.print()}
                className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 transition-all shadow-sm"
              >
                <Printer size={18} /> Print 
             </button>
             <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:scale-105 transition-all">
                <Download size={18} /> Export Financials
             </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
           <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 text-blue-600 flex items-center justify-center">
                 <TrendingUp size={24} />
              </div>
              <div>
                 <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Total Revenue</div>
                 <div className="text-3xl font-black font-mono">${totalRevenue?.toLocaleString()}</div>
              </div>
           </div>
           <div className="flex items-center gap-2 text-emerald-500 font-bold text-xs">
              <ArrowUpRight size={16} /> +12.5% from last period
           </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
           <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-900/20 text-rose-600 flex items-center justify-center">
                 <TrendingDown size={24} />
              </div>
              <div>
                 <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Total Expenses</div>
                 <div className="text-3xl font-black font-mono">${totalExpenses?.toLocaleString()}</div>
              </div>
           </div>
           <div className="flex items-center gap-2 text-rose-500 font-bold text-xs">
              <ArrowUpRight size={16} /> +4.2% from last period
           </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-transparent text-slate-900 dark:text-white p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50 dark:shadow-slate-900/40 relative overflow-hidden">
           <div className="relative z-10">
              <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/30">
                    <Scale size={24} />
                  </div>
                  <div>
                    <div className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Net Net Profit</div>
                    <div className="text-3xl font-black font-mono text-emerald-600 dark:text-emerald-400">${netProfit?.toLocaleString()}</div>
                  </div>
              </div>
              <div className="flex items-center justify-between">
                 <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest px-3 py-1 bg-white dark:bg-white/5 rounded-full border border-slate-200 dark:border-white/5 shadow-sm dark:shadow-none">
                   Margin: {profitMargin.toFixed(1)}%
                 </div>
                 {profitMargin > 0 ? <ArrowUpRight className="text-emerald-600 dark:text-emerald-500" size={24} /> : <ArrowDownRight className="text-rose-600 dark:text-rose-500" size={24} />}
              </div>
           </div>
           <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-[50px] -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
            <h3 className="text-xl font-bold mb-8">Performance Over Time</h3>
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={filteredData}>
                  <defs>
                    <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
                  <XAxis 
                    dataKey="month" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 11, fontWeight: 700, fill: '#94A3B8' }} 
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 11, fontWeight: 700, fill: '#94A3B8' }}
                    tickFormatter={(val) => `$${val/1000}k`}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 50px rgba(0,0,0,0.1)' }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#3B82F6" strokeWidth={3} fill="transparent" />
                  <Area type="monotone" dataKey="expenses" stroke="#EF4444" strokeWidth={3} fill="transparent" />
                  <Area type="monotone" dataKey="profit" stroke="#10B981" strokeWidth={4} fill="url(#colorProfit)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
         </div>

         <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
            <h3 className="text-xl font-bold mb-8">Expense Distribution (COGS Based)</h3>
            <div className="h-[300px] w-full mb-8">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={EXPENSE_BREAKDOWN} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} strokeOpacity={0.1} />
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    width={150} 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 700, fill: '#64748B' }}
                  />
                  <Tooltip />
                  <Bar dataKey="value" radius={[0, 10, 10, 0]} barSize={24}>
                    {EXPENSE_BREAKDOWN.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
               {EXPENSE_BREAKDOWN.map((item, i) => (
                 <div key={i} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                    <div className="flex items-center gap-2">
                       <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: item.color }} />
                       <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">{item.name.split(' ')[0]}</span>
                    </div>
                    <span className="text-xs font-black font-mono">${item.value?.toLocaleString()}</span>
                 </div>
               ))}
            </div>
         </div>
      </div>
    </div>
  );
}
