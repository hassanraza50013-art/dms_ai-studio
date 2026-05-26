import React, { useState } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { Shield, FileWarning, CheckCircle2, History, Scale, ScrollText, AlertTriangle, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useUIStore } from '../../store/uiStore';

interface Policy {
  id: number;
  title: string;
  version: string;
  status: 'ACTIVE' | 'DRAFT' | 'ARCHIVED';
  lastReview: string;
  category: string;
}

const DUMMY_POLICIES: Policy[] = [
  { id: 1, title: 'Data Retention Policy', version: '2.4.0', status: 'ACTIVE', lastReview: '2024-01-10', category: 'Compliance' },
  { id: 2, title: 'Inventory Valuation Policy', version: '1.2.0', status: 'ACTIVE', lastReview: '2023-11-15', category: 'Finance' },
  { id: 3, title: 'Procurement Workflow Standard', version: '3.0.1', status: 'DRAFT', lastReview: '2024-05-01', category: 'Operations' },
];

export default function GovernancePage() {
  const [policies] = useState<Policy[]>(DUMMY_POLICIES);
  const navigate = useNavigate();
  const { setActiveModule } = useUIStore();

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Governance & Compliance" 
        description="Monitor system integrity, manage corporate policies, and ensure regulatory compliance across all business units."
        breadcrumbs={[{ label: 'System Governance' }]}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          {/* Compliance Score */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-transparent rounded-[2.5rem] p-8 text-slate-900 dark:text-white relative overflow-hidden shadow-xl shadow-slate-200/50 dark:shadow-slate-900/40"
          >
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-8">
                <div className="px-4 py-1.5 bg-emerald-50 dark:bg-white/10 rounded-full text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-400/30 backdrop-blur-md">
                  Audit Grade: A+
                </div>
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-6xl font-black font-mono mb-2 tracking-tighter text-slate-900 dark:text-white">98.4%</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest leading-none">System Compliance Score</div>
                </div>
                <div className="w-20 h-20 rounded-3xl bg-emerald-500 flex items-center justify-center text-white shadow-xl shadow-emerald-500/20 dark:shadow-2xl dark:shadow-emerald-500/40 rotate-3">
                  <Shield size={40} />
                </div>
              </div>
              
              <div className="mt-8 pt-8 border-t border-slate-200 dark:border-white/5 grid grid-cols-2 gap-8">
                <div>
                   <div className="text-xl font-black text-slate-900 dark:text-white">0 Active Risks</div>
                   <p className="text-[10px] text-slate-500 uppercase tracking-widest font-black mt-1">Critical vulnerabilities detected</p>
                </div>
                <div>
                   <div className="text-xl font-black text-slate-900 dark:text-white">14 Controls</div>
                   <p className="text-[10px] text-slate-500 uppercase tracking-widest font-black mt-1">Automated monitoring active</p>
                </div>
              </div>
            </div>
            {/* Abstract Background pattern */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-40 h-40 bg-blue-500/5 rounded-full blur-[60px] translate-y-1/2 -translate-x-1/2" />
          </motion.div>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm"
          >
             <div className="p-8 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between">
                <h3 className="font-black text-xl flex items-center gap-3">
                  <ScrollText size={24} className="text-primary" />
                  Policy Register
                </h3>
                <button className="text-xs font-black uppercase tracking-widest text-primary hover:bg-primary/5 px-4 py-2 rounded-xl transition-all">View Archive</button>
             </div>
             <div className="divide-y divide-slate-50 dark:divide-slate-800">
                {policies.map((policy, i) => (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * i + 0.3 }}
                    key={policy.id} 
                    className="p-8 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-6">
                      <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:scale-110 group-hover:bg-primary/10 group-hover:text-primary transition-all shadow-sm">
                        <FileWarning size={20} />
                      </div>
                      <div>
                        <div className="font-black text-slate-900 dark:text-white text-lg tracking-tight mb-1 group-hover:text-primary transition-colors">{policy.title}</div>
                        <div className="flex items-center gap-3">
                          <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{policy.category}</span>
                          <span className="w-1 h-1 rounded-full bg-slate-300" />
                          <span className="text-[10px] font-mono font-black text-slate-400">BUILD {policy.version}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-12">
                       <div className="text-right">
                          <div className="text-[9px] font-black text-slate-300 uppercase tracking-widest mb-1">Signed Date</div>
                          <div className="text-xs font-mono font-black text-slate-700 dark:text-slate-300">{policy.lastReview}</div>
                       </div>
                       <div className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm ${policy.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                         {policy.status}
                       </div>
                    </div>
                  </motion.div>
                ))}
             </div>
          </motion.div>
        </div>

        <div className="space-y-6">
           <motion.div 
             initial={{ opacity: 0, x: 20 }}
             animate={{ opacity: 1, x: 0 }}
             className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 p-8 shadow-sm"
           >
              <div className="flex items-center justify-between mb-8">
                <h3 className="font-black text-lg flex items-center gap-3 text-slate-900 dark:text-white">
                  <History size={24} className="text-primary" />
                  Recent Protocol
                </h3>
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              </div>
              <div className="space-y-8">
                 {[
                   { user: 'Ahmed K.', act: 'Bypassed manual PO authorization for vendor V-202', time: '12m ago', type: 'WARN' },
                   { user: 'System', act: 'Scheduled backup completed successfully', time: '1h ago', type: 'INFO' },
                   { user: 'Sarah B.', act: 'Modified Taxes configuration for VAT 2024', time: '3h ago', type: 'AUDIT' },
                 ].map((log, i) => (
                   <div key={i} className="flex gap-5 relative group">
                      {i !== 2 && <div className="absolute left-[13px] top-8 w-[2px] h-12 bg-slate-100 dark:bg-slate-800 group-hover:bg-primary/20 transition-colors" />}
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 z-10 shadow-sm ${log.type === 'WARN' ? 'bg-amber-50 text-amber-600' : log.type === 'AUDIT' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}`}>
                         {log.type === 'WARN' ? <AlertTriangle size={14} /> : <CheckCircle2 size={14} />}
                      </div>
                      <div className="flex-1 min-w-0">
                         <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{log.user}</span>
                            <span className="text-[10px] font-mono font-black text-slate-300">{log.time}</span>
                         </div>
                         <p className="text-xs font-bold text-slate-700 dark:text-slate-300 leading-snug group-hover:text-primary transition-colors tracking-tight">{log.act}</p>
                      </div>
                   </div>
                 ))}
              </div>
              <button 
                onClick={() => {
                   setActiveModule('governance');
                   navigate('/governance/audit-logs');
                }}
                className="w-full py-4 mt-10 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-slate-900/10 flex items-center justify-center gap-2"
              >
                Access Audit Archives <ArrowRight size={14} />
              </button>
           </motion.div>

           <motion.div 
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ delay: 0.4 }}
             className="bg-slate-50 dark:bg-slate-950 rounded-[2.5rem] p-8 border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-primary/30 transition-colors group"
           >
              <div className="w-14 h-14 rounded-2xl bg-white dark:bg-slate-900 flex items-center justify-center text-primary mb-6 shadow-sm group-hover:scale-110 transition-transform">
                <Scale size={28} />
              </div>
              <h4 className="font-black text-xl mb-3 tracking-tight">Legal Safeguard</h4>
              <p className="text-[11px] leading-relaxed text-slate-500 font-bold uppercase tracking-wide opacity-80">
                 All system actions are immutable and cryptographically hashed for legal preservation. Visionary ERP reserves the right to report financial discrepancies to authorities based on your regional configuration.
              </p>
           </motion.div>
        </div>
      </div>
    </div>
  );
}
