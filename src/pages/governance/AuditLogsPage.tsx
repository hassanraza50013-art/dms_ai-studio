import React, { useState } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { 
  Shield, ShieldAlert, ShieldCheck, 
  Search, Filter, Calendar, 
  User, Activity, Lock, 
  Terminal, ArrowRight, Download
} from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import { cn } from '../../lib/utils';
import { motion } from 'motion/react';

interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  module: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  details: string;
  ip: string;
}

const AUDIT_DATA: AuditLog[] = [
  { id: 'LOG-001', timestamp: '2024-05-30 14:22:10', user: 'hassan@visionary.com', action: 'LOGIN_SUCCESS', module: 'Auth', severity: 'INFO', details: 'Session established via Google OAuth', ip: '192.168.1.45' },
  { id: 'LOG-002', timestamp: '2024-05-30 14:25:05', user: 'hassan@visionary.com', action: 'PERMISSION_REJECTED', module: 'Procurement', severity: 'WARNING', details: 'Attempted to authorize PO #405 without Level 2 clearance', ip: '192.168.1.45' },
  { id: 'LOG-003', timestamp: '2024-05-30 14:30:12', user: 'system_root', action: 'DATABASE_BACKUP', module: 'Core', severity: 'INFO', details: 'Nightly backup snapshot generated (Size: 4.2GB)', ip: '10.0.0.1' },
  { id: 'LOG-004', timestamp: '2024-05-30 14:35:45', user: 'ahmed.k@visionary.com', action: 'PRODUCT_ARCHIVED', module: 'Inventory', severity: 'CRITICAL', details: 'SKU: MON-SS-24 (Samsung Monitor) marked as discontinued', ip: '192.168.1.12' },
  { id: 'LOG-005', timestamp: '2024-05-30 14:40:00', user: 'admin@visionary.com', action: 'RBAC_ROLE_UPDATED', module: 'Governance', severity: 'WARNING', details: 'Elevated "Procurement Assistant" permissions to include "GRN Signature"', ip: '192.168.1.2' },
];

export default function AuditLogsPage() {
  const [data] = useState<AuditLog[]>(AUDIT_DATA);
  const [searchQuery, setSearchQuery] = useState('');

  const columns: ColumnDef<AuditLog>[] = [
    {
      accessorKey: 'timestamp',
      header: 'Event Timeline',
      cell: ({ row }) => (
        <div className="flex flex-col">
          <div className="font-mono text-xs font-black text-slate-900 dark:text-white">{row.original.timestamp}</div>
          <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">IP: {row.original.ip}</div>
        </div>
      ),
    },
    {
      accessorKey: 'user',
      header: 'Actor',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 border border-slate-200 dark:border-slate-700">
             <User size={14} />
          </div>
          <span className="text-sm font-bold text-slate-700 dark:text-slate-300 tracking-tight">{row.original.user}</span>
        </div>
      ),
    },
    {
      accessorKey: 'action',
      header: 'Action Protocol',
      cell: ({ row }) => (
        <div className="flex flex-col">
          <div className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-wider bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded w-fit border border-slate-200 dark:border-slate-700 font-mono">
            {row.original.action}
          </div>
          <div className="text-[10px] font-black text-primary uppercase mt-1 tracking-widest leading-none">
             MODULE: {row.original.module}
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'severity',
      header: 'Severity',
      cell: ({ row }) => {
        const config: any = {
           INFO: { icon: ShieldCheck, color: 'text-emerald-500 bg-emerald-50 shadow-emerald-500/10' },
           WARNING: { icon: Shield, color: 'text-amber-500 bg-amber-50 shadow-amber-500/10' },
           CRITICAL: { icon: ShieldAlert, color: 'text-rose-500 bg-rose-50 shadow-rose-500/10' },
        };
        const item = config[row.original.severity];
        const Icon = item.icon;
        return (
          <div className={cn("px-2.5 py-1 rounded-lg flex items-center gap-2 w-fit shadow-sm", item.color)}>
             <Icon size={14} />
             <span className="text-[10px] font-black tracking-widest">{row.original.severity}</span>
          </div>
        );
      },
    },
    {
      accessorKey: 'details',
      header: 'Audit Detail',
      cell: ({ row }) => (
        <div className="max-w-md truncate text-xs font-medium text-slate-500 italic">
          "{row.original.details}"
        </div>
      ),
    },
    {
      id: 'trace',
      cell: () => (
        <button className="flex items-center gap-1.5 text-[10px] font-black uppercase text-slate-400 hover:text-primary transition-all">
           Full Trace <ArrowRight size={12} />
        </button>
      )
    }
  ];

  const filteredLogs = data.filter(log => 
    log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.module.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Command Archives" 
        description="Immutable system audit trail. Track every lifecycle event, security challenge, and architectural modification."
        breadcrumbs={[
          { label: 'Governance', href: '/governance' },
          { label: 'Audit Logs' }
        ]}
        actions={
          <div className="flex items-center gap-3">
             <button className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-2xl text-sm font-black shadow-xl shadow-slate-900/10 hover:scale-105 active:scale-95 transition-all">
                <Download size={18} /> Export Archives
             </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Security Events', val: '2,401', icon: Lock, color: 'text-blue-500' },
          { label: 'Integrity Threats', val: '12', icon: ShieldAlert, color: 'text-rose-500' },
          { label: 'System Uptime', val: '99.99%', icon: Activity, color: 'text-emerald-500' },
          { label: 'Root Commands', val: '84', icon: Terminal, color: 'text-purple-500' },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm relative group overflow-hidden"
          >
             <div className="flex items-center justify-between mb-4">
                <div className={cn("w-10 h-10 rounded-2xl flex items-center justify-center bg-slate-50 dark:bg-slate-800", stat.color)}>
                  <stat.icon size={20} />
                </div>
                <div className="text-[10px] font-black text-emerald-500 uppercase">Secure</div>
             </div>
             <div className="text-3xl font-black font-mono leading-none mb-1 tracking-tighter">{stat.val}</div>
             <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest leading-none">{stat.label}</div>
             <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-slate-50 dark:bg-white/5 rounded-full blur-xl group-hover:scale-150 transition-transform" />
          </motion.div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
        <div className="relative w-full sm:max-w-md group">
          <Search className="absolute left-4 top-3 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Search Protocol: User, Action, or Module..." 
            className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-transparent focus:border-slate-200 dark:focus:border-slate-800 rounded-2xl outline-none focus:ring-4 focus:ring-primary/5 text-sm font-medium transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-3">
           <button className="flex items-center gap-2 px-6 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-500 hover:text-primary transition-all">
              <Filter size={16} /> Filter Severity
           </button>
           <button className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-lg shadow-slate-900/10 hover:scale-105 transition-all">
              Live Stream
           </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden">
        <DataTable 
          columns={columns} 
          data={filteredLogs} 
        />
      </div>
    </div>
  );
}
