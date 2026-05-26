import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Save, Building2, Mail, Phone, MapPin, Globe, CreditCard, Hash } from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader';
import toast from 'react-hot-toast';
import { motion } from 'motion/react';
import { useOrgProfileStore } from '../../store/orgProfileStore';

const orgSchema = z.object({
  name: z.string().min(2, 'Company name is required'),
  legal_name: z.string().min(2, 'Legal name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Valid phone number required'),
  website: z.string().url().optional().or(z.literal('')),
  tax_number: z.string().min(5, 'NTN/Tax number required'),
  registration_number: z.string().optional(),
  address: z.string().min(10, 'Full address is required'),
  currency: z.string().default('USD'),
  time_zone: z.string().default('UTC+5'),
});

type OrgFormValues = z.infer<typeof orgSchema>;

export default function OrganizationPage() {
  const { profile, setProfile } = useOrgProfileStore();

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<OrgFormValues>({
    resolver: zodResolver(orgSchema) as any,
    defaultValues: profile
  });

  useEffect(() => {
    reset(profile);
  }, [profile, reset]);

  const onSubmit = (data: OrgFormValues) => {
    console.log('Syncing Org Data:', data);
    setProfile(data);
    toast.success('Corporate configuration synchronized successfully');
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Organization Profile" 
        description="Manage your business identity, legal credentials, and global system defaults."
        breadcrumbs={[
          { label: 'Core Configuration', href: '/core' },
          { label: 'Organization' }
        ]}
      />

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-8 shadow-sm"
          >
            <div className="flex items-center gap-3 mb-8 border-b border-slate-50 dark:border-slate-800 pb-5">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <Building2 size={22} />
              </div>
              <h3 className="text-lg font-bold">Business Identity</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest pl-1">Display Name *</label>
                <input {...register('name')} className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold" />
                {errors.name && <p className="text-[10px] text-danger font-bold">{errors.name.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest pl-1">Legal Registered Title *</label>
                <input {...register('legal_name')} className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm" />
                {errors.legal_name && <p className="text-[10px] text-danger font-bold">{errors.legal_name.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest pl-1">Primary Email *</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 text-slate-400" size={16} />
                  <input {...register('email')} className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm" />
                </div>
                {errors.email && <p className="text-[10px] text-danger font-bold">{errors.email.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest pl-1">Contact Phone *</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 text-slate-400" size={16} />
                  <input {...register('phone')} className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm" />
                </div>
                {errors.phone && <p className="text-[10px] text-danger font-bold">{errors.phone.message}</p>}
              </div>

              <div className="md:col-span-2 space-y-1.5">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest pl-1">Corporate Address *</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 text-slate-400" size={16} />
                  <textarea {...register('address')} rows={3} className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm resize-none" />
                </div>
                {errors.address && <p className="text-[10px] text-danger font-bold">{errors.address.message}</p>}
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-8 shadow-sm"
          >
            <div className="flex items-center gap-3 mb-8 border-b border-slate-50 dark:border-slate-800 pb-5">
              <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary">
                <CreditCard size={22} />
              </div>
              <h3 className="text-lg font-bold">Tax & Legal Credentials</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest pl-1">Tax ID / NTN *</label>
                <div className="relative">
                  <Hash className="absolute left-3 top-3 text-slate-400" size={16} />
                  <input {...register('tax_number')} placeholder="e.g. 1234567-8" className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold" />
                </div>
                {errors.tax_number && <p className="text-[10px] text-danger font-bold">{errors.tax_number.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest pl-1">Company Web Domain</label>
                <div className="relative">
                  <Globe className="absolute left-3 top-3 text-slate-400" size={16} />
                  <input {...register('website')} placeholder="https://..." className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm" />
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="space-y-6">
          <div className="bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-transparent text-slate-900 dark:text-white rounded-3xl p-8 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/10">
            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-6">Regional Settings</h4>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase">System Currency</label>
                <select {...register('currency')} className="w-full bg-white dark:bg-slate-800 border-none rounded-xl py-3 px-4 text-sm font-bold outline-none ring-1 ring-slate-200 dark:ring-white/5 shadow-sm dark:shadow-none">
                  <option value="PKR">Pakistani Rupee (₨)</option>
                  <option value="USD">US Dollar ($)</option>
                  <option value="EUR">Euro (€)</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Operational Timezone</label>
                <select {...register('time_zone')} className="w-full bg-white dark:bg-slate-800 border-none rounded-xl py-3 px-4 text-sm font-bold outline-none ring-1 ring-slate-200 dark:ring-white/5 shadow-sm dark:shadow-none">
                  <option value="UTC+5">Asia/Karachi (UTC+5)</option>
                  <option value="UTC+0">London (UTC+0)</option>
                  <option value="UTC-5">New York (UTC-5)</option>
                </select>
              </div>
            </div>

            <div className="mt-12 pt-8 border-t border-slate-200 dark:border-white/5">
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                <Save size={18} />
                {isSubmitting ? 'Syncing...' : 'Update Policy'}
              </button>
              <p className="text-[9px] text-slate-500 text-center mt-4 font-bold uppercase italic">Global impact applied instantly</p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 border-dashed">
            <h4 className="text-xs font-black uppercase text-slate-400 mb-4">Organizational Logo</h4>
            <div className="w-full aspect-square bg-slate-50 dark:bg-slate-950 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center gap-3 group cursor-pointer hover:border-primary/50 transition-colors">
              <div className="w-20 h-20 rounded-full bg-white dark:bg-slate-900 shadow-xl flex items-center justify-center text-slate-300 group-hover:text-primary transition-colors">
                 <Building2 size={32} />
              </div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Upload Brand Mark</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
