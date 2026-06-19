import React, { useState } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { useAuthStore } from '../../store/authStore';
import { User, Mail, Shield, Smartphone, Globe, Lock, Bell, Palette, LogOut, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import toast from 'react-hot-toast';

export default function UserProfilePage() {
  const { user, clearAuth } = useAuthStore();
  const [isUpdating, setIsUpdating] = useState(false);

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    setTimeout(() => {
      setIsUpdating(false);
      toast.success('Security identity updated successfully');
    }, 1000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <PageHeader 
        title="My Profile" 
        description="Manage your personal identity, security credentials, and application interface preferences."
        breadcrumbs={[{ label: 'Profile' }]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-100 dark:border-slate-800 text-center relative overflow-hidden group">
            <div className="relative z-10">
              <div className="w-32 h-32 rounded-[2.5rem] bg-slate-900 text-white flex items-center justify-center text-4xl font-black mx-auto mb-6 shadow-2xl group-hover:scale-105 transition-transform duration-500">
                {(user?.name || 'User').split(' ').map(n => n.charAt(0)).join('')}
              </div>
              <h3 className="text-xl font-bold mb-1">{user?.name}</h3>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">{user?.role || 'Enterprise User'}</p>
              
              <div className="mt-8 pt-8 border-t border-slate-50 dark:border-slate-800 space-y-4">
                 <div className="flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                    <div className="flex items-center gap-3 text-slate-400">
                       <Shield size={16} />
                       <span className="text-[10px] font-black uppercase tracking-widest leading-none">Account Status</span>
                    </div>
                    <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest flex items-center gap-1.5">
                      <CheckCircle2 size={12} /> Verified
                    </span>
                 </div>
                 <div className="flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                    <div className="flex items-center gap-3 text-slate-400">
                       <Lock size={16} />
                       <span className="text-[10px] font-black uppercase tracking-widest leading-none">Security Level</span>
                    </div>
                    <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest leading-none">Level 4 Tier</span>
                 </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 overflow-hidden">
             <div className="divide-y divide-slate-50 dark:divide-slate-800 text-sm font-bold">
                <button className="w-full px-6 py-4 flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-slate-600 dark:text-slate-400">
                   <Bell size={18} /> Notifications
                </button>
                <button className="w-full px-6 py-4 flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-slate-600 dark:text-slate-400">
                   <Palette size={18} /> UI Preferences
                </button>
                <button className="w-full px-6 py-4 flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-slate-600 dark:text-slate-400">
                   <Lock size={18} /> Password & MFA
                </button>
                <button 
                  onClick={clearAuth}
                  className="w-full px-6 py-4 flex items-center gap-4 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors text-danger"
                >
                   <LogOut size={18} /> Logout Session
                </button>
             </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
           <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 p-8">
              <h3 className="text-xl font-bold mb-8 flex items-center gap-3">
                 <User size={24} className="text-primary" />
                 Personal Information
              </h3>
              
              <form onSubmit={handleUpdateProfile} className="space-y-6">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Full Identity</label>
                       <div className="relative">
                          <User className="absolute left-4 top-3.5 text-slate-400" size={18} />
                          <input 
                            defaultValue={user?.name}
                            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-transparent focus:border-primary rounded-2xl outline-none transition-all font-bold"
                          />
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Communication Channel</label>
                       <div className="relative">
                          <Mail className="absolute left-4 top-3.5 text-slate-400" size={18} />
                          <input 
                            defaultValue={user?.email}
                            type="email"
                            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-transparent focus:border-primary rounded-2xl outline-none transition-all font-bold"
                          />
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Mobile Terminal</label>
                       <div className="relative">
                          <Smartphone className="absolute left-4 top-3.5 text-slate-400" size={18} />
                          <input 
                            placeholder="+92 3XX XXXXXXX"
                            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-transparent focus:border-primary rounded-2xl outline-none transition-all font-bold font-mono"
                          />
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Primary Region</label>
                       <div className="relative">
                          <Globe className="absolute left-4 top-3.5 text-slate-400" size={18} />
                          <select className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-transparent focus:border-primary rounded-2xl outline-none transition-all font-bold appearance-none">
                             <option>Pakistan (Asia/Karachi)</option>
                             <option>UAE (Asia/Dubai)</option>
                             <option>USA (America/New_York)</option>
                          </select>
                       </div>
                    </div>
                 </div>

                 <div className="pt-8">
                    <button 
                      type="submit"
                      disabled={isUpdating}
                      className="w-full md:w-auto px-12 py-4 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
                    >
                      {isUpdating ? 'Synchronizing Intelligence...' : 'Preserve Profile Changes'}
                    </button>
                 </div>
              </form>
           </div>

           <div className="bg-red-50 dark:bg-red-950/10 rounded-[2.5rem] border border-red-100 dark:border-red-900/20 p-8">
              <h3 className="text-xl font-bold mb-2 flex items-center gap-3 text-danger">
                 <Shield className="fill-danger/10" size={24} />
                 Terminal Safety Zone
              </h3>
              <p className="text-xs font-medium text-slate-500 mb-6 max-w-xl">
                Identity deletion is permanent and will revoke all access keys across the Visionary ERP network. Audit logs associated with your identity will remain for regulatory compliance.
              </p>
              <button className="px-8 py-3 bg-white dark:bg-slate-950 border border-red-200 dark:border-red-900 text-danger rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-danger hover:text-white transition-all">
                Deactivate My Identity
              </button>
           </div>
        </div>
      </div>
    </div>
  );
}
