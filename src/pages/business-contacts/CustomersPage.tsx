import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { CustomerForm } from '../../components/modules/business-contacts/CustomerForm';
import { ImportWizard } from '../../components/shared/ImportWizard';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Plus, Download, Upload, User, Search, Filter, Phone, Mail, Building2, Wallet, UserCheck, TrendingUp, ShieldCheck } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';
import { cn } from '../../lib/utils';
import { motion } from 'motion/react';

interface Customer {
  id: number;
  name: string;
  category_name: string;
  contact_person: string;
  contact_no: string;
  email: string;
  address: string;
  receivable_balance: number;
  is_active: boolean;
}

const DUMMY_CUSTOMERS: Customer[] = [
  { id: 1, name: 'Metro Retail Store', category_name: 'Wholesale', contact_person: 'Bilal Ahmed', contact_no: '+92 331 4567890', email: 'orders@metro.pk', address: 'Plot 4, Blue Area, Islamabad', receivable_balance: 1450.00, is_active: true },
  { id: 2, name: 'Imtiaz Super Market', category_name: 'Key Account', contact_person: 'Sarah Khan', contact_no: '+92 300 1234567', email: 'procurement@imtiaz.com', address: 'DHA Phase 6, Karachi', receivable_balance: 0.00, is_active: true },
  { id: 3, name: 'Local Corner Shop', category_name: 'Retail', contact_person: 'Babar Azam', contact_no: '+92 312 9876543', email: 'corner@shop.pk', address: 'Saddar, Rawalpindi', receivable_balance: 420.50, is_active: false },
];

const CUSTOMER_CATEGORIES = [
  { id: '1', name: 'Standard Retail' },
  { id: '2', name: 'Wholesale' },
  { id: '3', name: 'Key Account' },
  { id: '4', name: 'Distributor' },
];

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string[]>([]);
  const [selectedRows, setSelectedRows] = useState<Customer[]>([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  const fetchCustomers = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/customers');
      setCustomers(response.data.data || response.data);
    } catch (error) {
       console.error('Failed to fetch customers:', error);
       toast.error('Failed to load customers');
    } finally {
       setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const customerTemplateCsv = 'data:text/csv;charset=utf-8,Name,Category,Contact_Person,Contact_No,Email,Address,Receivable_Balance,Status\nTest Customer,Standard Retail,John Doe,+1234567890,john@example.com,123 Main St,0.00,Active';

  const handleExport = () => {
    const csvContent = [
      ['Name', 'Category', 'Contact Person', 'Contact No', 'Email', 'Address', 'Receivable Balance', 'Status'].join(','),
      ...customers.map(c => [
        `"${c.name}"`,
        c.category_name,
        `"${c.contact_person}"`,
        c.contact_no,
        c.email,
        `"${c.address}"`,
        c.receivable_balance,
        c.is_active ? 'Active' : 'Inactive'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `customers_export_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Customers exported successfully');
  };

  const confirmBulkDelete = async () => {
    try {
      await Promise.all(selectedRows.map(r => api.delete(`/customers/${r.id}`)));
      toast.success(`${selectedRows.length} customers removed`);
      fetchCustomers();
    } catch (error) {
      console.error('Bulk delete failed:', error);
      toast.error('Some customers might not have been deleted');
    } finally {
      setSelectedRows([]);
      setIsBulkDeleteOpen(false);
    }
  };

  const handleCreate = () => {
    setSelectedCustomer(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedCustomer) return;
    try {
      await api.delete(`/customers/${selectedCustomer.id}`);
      toast.success('Customer profile removed');
      fetchCustomers();
    } catch (error) {
       console.error('Delete customer failed:', error);
       toast.error('Failed to remove customer');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const handleFormSubmit = async (data: any) => {
    try {
      if (selectedCustomer) {
        await api.put(`/customers/${selectedCustomer.id}`, data);
        toast.success('Customer profile synced');
      } else {
        await api.post('/customers', data);
        toast.success('Customer registered in system');
      }
      fetchCustomers();
      setIsFormOpen(false);
    } catch (error) {
       
       toast.error('Failed to save customer');
    }
  };

  const handleImport = async (data: any[]) => {
    try {
      await api.post('/customers/import', { data });
      toast.success(`${data.length} customers imported`);
      fetchCustomers();
      setIsImportOpen(false);
    } catch (error) {
      console.error('Import failed:', error);
      toast.error('Failed to import customers');
    }
  };

  const columns: ColumnDef<Customer>[] = [
    {
      accessorKey: 'name',
      header: 'Consumer Asset',
      cell: ({ row }) => (
        <div className="flex items-center gap-4 group">
          <div className="w-12 h-12 rounded-2xl bg-secondary/5 flex items-center justify-center text-secondary border border-secondary/10 font-black text-xl shadow-sm group-hover:scale-110 group-hover:bg-secondary/10 transition-all">
            {row.original.name.charAt(0)}
          </div>
          <div>
            <div className="font-black text-slate-900 dark:text-white leading-tight text-lg tracking-tight group-hover:text-primary transition-colors">{row.original.name}</div>
            <div className="text-[10px] font-black uppercase text-slate-400 mt-1 tracking-widest leading-none">CONSUMER ID: CUST-{row.original.id.toString().padStart(5, '0')}</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'category_name',
      header: 'Segment',
      cell: ({ row }) => (
        <div className="px-3 py-1 bg-slate-50 dark:bg-slate-800 rounded-xl font-black text-[10px] uppercase text-slate-500 tracking-widest border border-slate-100 dark:border-slate-700 shadow-sm">
          {row.original.category_name}
        </div>
      ),
    },
    {
      accessorKey: 'contact_person',
      header: 'Account Manager',
      cell: ({ row }) => (
        <div className="space-y-1.5 py-1">
          <div className="text-sm font-black text-slate-700 dark:text-slate-300 tracking-tight flex items-center gap-2">
            <User size={14} className="text-primary" /> {row.original.contact_person}
          </div>
          <div className="flex items-center gap-3 text-[10px] font-black uppercase text-slate-400 tracking-widest">
            <span className="flex items-center gap-1"><Phone size={10} className="text-primary" /> {row.original.contact_no}</span>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'receivable_balance',
      header: 'Fiscal Exposure',
      cell: ({ row }) => (
        <div className="flex flex-col">
          <div className={cn(
            "font-mono font-black text-sm tracking-tighter leading-none",
            row.original.receivable_balance > 0 ? "text-rose-500" : "text-emerald-500"
          )}>
            ${row.original.receivable_balance.toFixed(2)}
          </div>
          <span className="text-[9px] font-black uppercase text-slate-400 mt-1 leading-none tracking-widest">
            {row.original.receivable_balance > 0 ? 'DEBT LOCK' : 'SECURE'}
          </span>
        </div>
      ),
    },
    {
      accessorKey: 'is_active',
      header: 'Integrity',
      cell: ({ row }) => (
        <div className="flex items-center gap-2 px-3 py-1 bg-slate-50 dark:bg-slate-800 w-fit rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm">
           <div className={cn("w-2 h-2 rounded-full", row.original.is_active ? "bg-emerald-500 shadow-emerald-500/50 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-rose-500")} />
           <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{row.original.is_active ? 'Active' : 'Suspended'}</span>
        </div>
      ),
    },
    {
      id: 'actions',
      header: 'Control',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <button 
            onClick={() => handleEdit(row.original)}
            className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-primary rounded-xl transition-all shadow-sm"
          >
            <Edit2 size={18} />
          </button>
          <button 
            onClick={() => handleDeleteTrigger(row.original)}
            className="p-2.5 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-400 hover:text-rose-600 rounded-xl transition-all shadow-sm"
          >
            <Trash2 size={18} />
          </button>
        </div>
      ),
    },
  ];

  const filteredCustomers = customers.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.email.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.contact_person.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter.length > 0 ? categoryFilter.includes(c.category_name) : true;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Consumer Network" 
        description="Monitor customer health, manage distribution partnerships, and track fiscal exposure across your global network."
        breadcrumbs={[
          { label: 'Business Contacts', href: '/business-contacts' },
          { label: 'Customers' }
        ]}
        actions={
          <div className="flex items-center gap-3">
            <button onClick={handleExport} className="hidden sm:flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm">
              <Download size={16} className="text-secondary" /> Export Registry
            </button>
            <button 
              onClick={() => setIsImportOpen(true)}
              className="hidden sm:flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm"
            >
              <Upload size={16} className="text-secondary" /> Mass Enrollment
            </button>
            <button 
              onClick={handleCreate}
              className="flex items-center gap-3 px-6 py-3 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-2xl text-sm font-black shadow-2xl shadow-slate-900/20 hover:scale-105 active:scale-95 transition-all"
            >
              <Plus size={20} /> Register Partner
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Active Asset Base', val: customers.length.toString(), icon: UserCheck, color: 'text-secondary' },
          { label: 'Network Revenue', val: '$241k', icon: TrendingUp, color: 'text-emerald-500' },
          { label: 'Risk Exposure', val: `$${customers.reduce((acc, curr) => acc + curr.receivable_balance, 0)?.toLocaleString()}`, icon: Wallet, color: 'text-rose-500' },
          { label: 'Auth Status', val: 'Secure', icon: ShieldCheck, color: 'text-blue-500' },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm relative group overflow-hidden"
          >
             <div className="flex items-center justify-between mb-4">
                <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center bg-slate-50 dark:bg-slate-800 transition-transform group-hover:scale-110", stat.color)}>
                  <stat.icon size={24} />
                </div>
                <div className="text-[10px] font-black text-emerald-500 uppercase tracking-widest bg-emerald-50 px-2 py-0.5 rounded-full shadow-sm">Verified</div>
             </div>
             <div className="text-3xl font-black font-mono leading-none mb-1 tracking-tighter">{stat.val}</div>
             <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest leading-none">{stat.label}</div>
             <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-slate-50 dark:bg-white/5 rounded-full blur-xl group-hover:scale-150 transition-transform" />
          </motion.div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
        <div className="relative w-full sm:max-w-md group flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3 text-slate-400 group-focus-within:text-secondary transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search Registry..." 
              className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-transparent focus:border-slate-200 dark:focus:border-slate-800 rounded-2xl outline-none focus:ring-4 focus:ring-secondary/5 text-sm font-medium transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="relative">
             <Filter className="absolute left-3 top-3.5 text-slate-400 group-focus-within:text-primary transition-colors" size={16} />
             <select 
               multiple
               value={categoryFilter}
               onChange={(e) => {
                 const values = Array.from(e.target.selectedOptions, (option: any) => option.value);
                 if (values.includes("")) setCategoryFilter([]);
                 else setCategoryFilter(values);
               }}
               className="pl-10 pr-8 py-2 h-11 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:text-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all cursor-pointer"
               style={{ scrollbarWidth: 'none' }}
             >
               <option value="" className="py-1 px-2 checked:bg-primary/10">All Segments</option>
               {CUSTOMER_CATEGORIES.map(c => (
                 <option key={c.id} value={c.name} className="py-1 px-2 checked:bg-primary/10">{c.name}</option>
               ))}
             </select>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
           <div className="hidden lg:flex items-center gap-4 border-l border-slate-100 dark:border-slate-800 pl-6 ml-2">
              <div className="text-right">
                <div className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] leading-none mb-1">Fiscal Strength</div>
                <div className="text-sm font-black font-mono text-emerald-500">OPTIMAL</div>
              </div>
           </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden pb-4">
        <DataTable 
          columns={columns} 
          data={filteredCustomers}
          enableSelection
          onSelectionChange={setSelectedRows}
          bulkActions={
            <button 
              onClick={() => setIsBulkDeleteOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40 border border-red-200 dark:border-red-900/50 rounded-xl text-xs font-bold transition-all"
            >
              <Trash2 size={14} />
              Delete Selected ({selectedRows.length})
            </button>
          } 
        />
      </div>

      <CustomerForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedCustomer ? { ...selectedCustomer, category_id: CUSTOMER_CATEGORIES.find(c => c.name === selectedCustomer.category_name)?.id } : undefined}
        onSubmit={handleFormSubmit}
        categories={CUSTOMER_CATEGORIES}
      />

      <ImportWizard 
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        title="Customers"
        onImport={handleImport}
        templateUrl={customerTemplateCsv}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Deactivate Account?"
        message={`Warning: You are about to remove '${selectedCustomer?.name}'. Their transaction history will be maintained but they will be unable to place new orders.`}
        confirmText="Confirm"
        variant="danger"
      />

      <ConfirmModal 
        isOpen={isBulkDeleteOpen}
        onClose={() => setIsBulkDeleteOpen(false)}
        onConfirm={confirmBulkDelete}
        title="Delete Multiple Accounts"
        message={`Are you sure you want to remove ${selectedRows.length} selected customers? This action cannot be undone.`}
        confirmText="Delete Selected"
        variant="danger"
      />
    </div>
  );
}
