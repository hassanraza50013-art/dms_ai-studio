import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { SupplierForm } from '../../components/modules/business-contacts/SupplierForm';
import { ImportWizard } from '../../components/shared/ImportWizard';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Plus, Download, Upload, Search, Phone, Mail, Building2, UserCheck, ShieldAlert, CreditCard, Activity } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';
import { cn } from '../../lib/utils';
import { motion } from 'motion/react';

interface Supplier {
  id: number;
  name: string;
  contact_person: string;
  contact_no: string;
  email: string;
  address: string;
  balance: string;
  is_active: boolean;
}

const DUMMY_SUPPLIERS: Supplier[] = [
  { id: 1, name: 'Tech Logistics Co.', contact_person: 'Ahmed Khan', contact_no: '+92 331 4567890', email: 'ahmed@techlogistics.pk', address: 'Plot 45, Sector I-9, Islamabad', balance: '$12,450', is_active: true },
  { id: 2, name: 'Premium Foods Ltd', contact_person: 'Sara Williams', contact_no: '+92 300 1234567', email: 'orders@premiumfoods.com', address: 'Phase 5, DHA, Lahore', balance: '$0', is_active: true },
  { id: 3, name: 'Auto Parts Plaza', contact_person: 'John Doe', contact_no: '+92 312 9876543', email: 'john@autoparts.com', address: 'Saddar, Karachi', balance: '$4,200', is_active: false },
];

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRows, setSelectedRows] = useState<Supplier[]>([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  const fetchSuppliers = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/suppliers');
      setSuppliers(response.data.data || response.data);
    } catch (error) {
       console.error('Failed to fetch suppliers:', error);
       toast.error('Failed to load suppliers');
    } finally {
       setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const supplierTemplateCsv = 'data:text/csv;charset=utf-8,Name,Contact_Person,Contact_No,Email,Address,Balance,Status\nTest Supplier,Alice Smith,+9876543210,alice@example.com,456 Oak St,0,Active';

  const handleExport = () => {
    const csvContent = [
      ['Name', 'Contact Person', 'Contact No', 'Email', 'Address', 'Balance', 'Status'].join(','),
      ...suppliers.map(s => [
        `"${s.name}"`,
        `"${s.contact_person}"`,
        s.contact_no,
        s.email,
        `"${s.address}"`,
        typeof s.balance === 'string' ? s.balance.replace('$', '') : s.balance,
        s.is_active ? 'Active' : 'Inactive'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `suppliers_export_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Suppliers exported successfully');
  };

  const confirmBulkDelete = async () => {
    try {
      await Promise.all(selectedRows.map(r => api.delete(`/suppliers/${r.id}`)));
      toast.success(`${selectedRows.length} suppliers removed`);
      fetchSuppliers();
    } catch (error) {
      console.error('Bulk delete failed:', error);
      toast.error('Some suppliers might not have been deleted');
    } finally {
      setSelectedRows([]);
      setIsBulkDeleteOpen(false);
    }
  };

  const handleCreate = () => {
    setSelectedSupplier(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedSupplier) return;
    try {
      await api.delete(`/suppliers/${selectedSupplier.id}`);
      toast.success('Supplier removed successfully');
      fetchSuppliers();
    } catch (error) {
       console.error('Delete supplier failed:', error);
       toast.error('Failed to remove supplier');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const handleFormSubmit = async (data: any) => {
    try {
      if (selectedSupplier) {
        await api.put(`/suppliers/${selectedSupplier.id}`, data);
        toast.success('Supplier profile updated');
      } else {
        await api.post('/suppliers', data);
        toast.success('Supplier registered successfully');
      }
      fetchSuppliers();
      setIsFormOpen(false);
    } catch (error) {
      
      toast.error('Failed to save supplier data');
    }
  };

  const handleImport = async (data: any[]) => {
    try {
      await api.post('/suppliers/import', { data });
      toast.success(`${data.length} suppliers imported`);
      fetchSuppliers();
      setIsImportOpen(false);
    } catch (error) {
      console.error('Import failed:', error);
      toast.error('Failed to import suppliers');
    }
  };

  const columns: ColumnDef<Supplier>[] = [
    {
      accessorKey: 'name',
      header: 'Supplier Identity',
      cell: ({ row }) => (
        <div className="flex items-center gap-4 group">
          <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-all border border-slate-100 dark:border-slate-700 shadow-sm">
            <Building2 size={24} />
          </div>
          <div>
            <div className="font-black text-slate-900 dark:text-white leading-tight text-lg tracking-tight group-hover:text-primary transition-colors">{row.original.name}</div>
            <div className="text-[10px] text-slate-400 font-black uppercase mt-1 tracking-widest leading-none">SYSID: SUP-{row.original.id.toString().padStart(4, '0')}</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'contact_person',
      header: 'Strategic Liaison',
      cell: ({ row }) => (
        <div className="space-y-1.5 py-1">
          <div className="text-sm font-black text-slate-700 dark:text-slate-300 tracking-tight">{row.original.contact_person}</div>
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 text-[10px] text-slate-400 font-black uppercase tracking-wider">
               <Phone size={10} className="text-primary" /> {row.original.contact_no}
            </div>
            {row.original.email && (
              <div className="flex items-center gap-2 text-[10px] text-slate-400 font-black uppercase tracking-wider">
                <Mail size={10} className="text-primary" /> {row.original.email}
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'balance',
      header: 'Asset Exposure',
      cell: ({ row }) => (
        <div className="flex flex-col">
          <div className={cn(
            "font-mono font-black text-sm leading-none tracking-tighter",
            row.original.balance !== '$0' ? "text-rose-500" : "text-emerald-500"
          )}>
            {row.original.balance}
          </div>
          <span className="text-[9px] font-black uppercase text-slate-400 mt-1 leading-none tracking-widest">
            {row.original.balance !== '$0' ? 'LIABILITY' : 'SETTLED'}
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
           <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{row.original.is_active ? 'Verified' : 'Blacklisted'}</span>
        </div>
      ),
    },
    {
      id: 'actions',
      header: 'Command',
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

  const filteredSuppliers = suppliers.filter(s => {
    return s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
           s.email.toLowerCase().includes(searchQuery.toLowerCase()) || 
           s.contact_person.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Supply Network" 
        description="Monitor vendor health, manage strategic procurement liaisons, and maintain high-fidelity business contact profiles."
        breadcrumbs={[
          { label: 'Business Contacts', href: '/business-contacts' },
          { label: 'Suppliers' }
        ]}
        actions={
          <div className="flex items-center gap-3">
            <button onClick={handleExport} className="hidden sm:flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm">
              <Download size={16} className="text-primary" /> Export Data
            </button>
            <button 
              onClick={() => setIsImportOpen(true)}
              className="hidden sm:flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm"
            >
              <Upload size={16} className="text-primary" /> Multi-Inject
            </button>
            <button 
              onClick={handleCreate}
              className="flex items-center gap-3 px-6 py-3 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-2xl text-sm font-black shadow-2xl shadow-slate-900/20 hover:scale-105 active:scale-95 transition-all"
            >
              <Plus size={20} /> Register Vendor
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Vendors', val: suppliers.length.toString(), icon: Building2, color: 'text-blue-500' },
          { label: 'Active Partners', val: suppliers.filter(s => s.is_active).length.toString(), icon: UserCheck, color: 'text-emerald-500' },
          { label: 'Total Payable', val: '$84.2k', icon: CreditCard, color: 'text-rose-500' },
          { label: 'Network Uptime', val: '99.2%', icon: Activity, color: 'text-amber-500' },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm relative group overflow-hidden"
          >
             <div className="flex items-center justify-between mb-4">
                <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center bg-slate-50 dark:bg-slate-800 transition-transform group-hover:scale-110", stat.color)}>
                  <stat.icon size={24} />
                </div>
                <div className="text-[10px] font-black text-emerald-500 uppercase tracking-widest bg-emerald-50 px-2 py-0.5 rounded-full shadow-sm">Online</div>
             </div>
             <div className="text-3xl font-black font-mono leading-none mb-1 tracking-tighter">{stat.val}</div>
             <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest leading-none">{stat.label}</div>
             <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-slate-50 dark:bg-white/5 rounded-full blur-xl group-hover:scale-150 transition-transform" />
          </motion.div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
        <div className="relative w-full sm:max-w-md group">
          <Search className="absolute left-4 top-3 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Search Network..." 
            className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-transparent focus:border-slate-200 dark:focus:border-slate-800 rounded-2xl outline-none focus:ring-4 focus:ring-primary/5 text-sm font-medium transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden pb-4">
        <DataTable 
          columns={columns} 
          data={filteredSuppliers}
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

      <SupplierForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedSupplier}
        onSubmit={handleFormSubmit}
      />

      <ImportWizard 
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        title="Suppliers"
        onImport={handleImport}
        templateUrl={supplierTemplateCsv}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Remove Supplier?"
        message={`Are you sure you want to remove '${selectedSupplier?.name}'? This will permanently delete their profile and contact information from the system.`}
        confirmText="Remove Supplier"
        variant="danger"
      />

      <ConfirmModal 
        isOpen={isBulkDeleteOpen}
        onClose={() => setIsBulkDeleteOpen(false)}
        onConfirm={confirmBulkDelete}
        title="Delete Multiple Suppliers"
        message={`Are you sure you want to remove ${selectedRows.length} selected suppliers? This action cannot be undone.`}
        confirmText="Delete Selected"
        variant="danger"
      />
    </div>
  );
}
