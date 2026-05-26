import React, { useState } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { BrandForm } from '../../components/modules/inventory/BrandForm';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Plus, Tag, Globe, Package } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';

interface Brand {
  id: number;
  name: string;
  website: string;
  products_count: number;
  is_active: boolean;
}

const DUMMY_BRANDS: Brand[] = [
  { id: 1, name: 'Samsung', website: 'https://samsung.com', products_count: 145, is_active: true },
  { id: 2, name: 'Logitech', website: 'https://logitech.com', products_count: 82, is_active: true },
  { id: 3, name: 'HP', website: 'https://hp.com', products_count: 67, is_active: true },
  { id: 4, name: 'Local Master', website: '', products_count: 12, is_active: false },
];

export default function BrandsPage() {
  const [brands, setBrands] = useState<Brand[]>(DUMMY_BRANDS);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState<Brand | undefined>(undefined);
  const [selectedRows, setSelectedRows] = useState<Brand[]>([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  const handleCreate = () => {
    setSelectedBrand(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (brand: Brand) => {
    setSelectedBrand(brand);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (brand: Brand) => {
    setSelectedBrand(brand);
    setIsDeleteOpen(true);
  };

  const confirmDelete = () => {
    setBrands(prev => prev.filter(b => b.id !== selectedBrand?.id));
    toast.success('Brand removed from catalog');
    setIsDeleteOpen(false);
  };

  const confirmBulkDelete = () => {
    const idsToDelete = selectedRows.map(r => r.id);
    setBrands(prev => prev.filter(b => !idsToDelete.includes(b.id)));
    toast.success(`${selectedRows.length} brands removed from catalog`);
    setSelectedRows([]);
    setIsBulkDeleteOpen(false);
  };

  const handleFormSubmit = (data: any) => {
    if (selectedBrand) {
      setBrands(prev => prev.map(b => b.id === selectedBrand.id ? { ...b, ...data } : b));
      toast.success('Brand details updated');
    } else {
      const newBrand = {
        ...data,
        id: Math.max(...brands.map(b => b.id)) + 1,
        products_count: 0
      };
      setBrands(prev => [newBrand, ...prev]);
      toast.success('Brand added successfully');
    }
    setIsFormOpen(false);
  };

  const columns: ColumnDef<Brand>[] = [
    {
      accessorKey: 'name',
      header: 'Manufacturer / Brand',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-primary border border-slate-200 dark:border-slate-800">
            <Tag size={20} />
          </div>
          <div className="font-bold text-slate-900 dark:text-white">{row.original.name}</div>
        </div>
      ),
    },
    {
      accessorKey: 'website',
      header: 'Web Presence',
      cell: ({ row }) => (
        row.original.website ? (
          <a 
            href={row.original.website} 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline hover:text-primary-dark transition-colors"
          >
            <Globe size={12} /> External Site
          </a>
        ) : <span className="text-slate-400 font-medium">No Website</span>
      ),
    },
    {
      accessorKey: 'products_count',
      header: 'Catalog Scale',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <div className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-mono font-bold text-xs">
            {row.original.products_count}
          </div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Items</span>
        </div>
      ),
    },
    {
      accessorKey: 'is_active',
      header: 'Status',
      cell: ({ row }) => <StatusBadge status={row.original.is_active} />,
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <button 
            title="View Related Products"
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-primary rounded-lg transition-all"
          >
            <Package size={16} />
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
        title="Inventory Brands" 
        description="Maintain manufacturer profiles and brand associations for your product catalog."
        breadcrumbs={[
          { label: 'Inventory', href: '/inventory' },
          { label: 'Brands' }
        ]}
        actions={
          <button 
            onClick={handleCreate}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:scale-105 active:scale-95 transition-all"
          >
            <Plus size={18} /> Add New Brand
          </button>
        }
      />

      <DataTable 
        columns={columns} 
        data={brands} 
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

      <BrandForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedBrand}
        onSubmit={handleFormSubmit}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Remove Brand?"
        message={`Are you sure you want to remove '${selectedBrand?.name}'? This will disconnect it from all catalog items.`}
        confirmText="Confirm"
        variant="danger"
      />

      <ConfirmModal 
        isOpen={isBulkDeleteOpen}
        onClose={() => setIsBulkDeleteOpen(false)}
        onConfirm={confirmBulkDelete}
        title="Delete Multiple Brands"
        message={`Are you sure you want to remove ${selectedRows.length} selected brands? Products associated with them will lose their brand classification.`}
        confirmText="Delete Selected"
        variant="danger"
      />
    </div>
  );
}
