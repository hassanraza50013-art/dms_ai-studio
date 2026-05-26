import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ContextState {
  organization_id: number | null;
  branch_id: number | null;
  warehouse_id: number | null;
  organization_name?: string;
  branch_name?: string;
  warehouse_name?: string;
  setContext: (ctx: {
    organization_id?: number | null;
    branch_id?: number | null;
    warehouse_id?: number | null;
    organization_name?: string;
    branch_name?: string;
    warehouse_name?: string;
  }) => void;
  clearContext: () => void;
}

export const useContextStore = create<ContextState>()(
  persist(
    (set) => ({
      organization_id: null,
      branch_id: null,
      warehouse_id: null,
      organization_name: undefined,
      branch_name: undefined,
      warehouse_name: undefined,
      setContext: (ctx) => set(prev => ({ ...prev, ...ctx })),
      clearContext: () =>
        set({
          organization_id: null,
          branch_id: null,
          warehouse_id: null,
          organization_name: undefined,
          branch_name: undefined,
          warehouse_name: undefined,
        }),
    }),
    {
      name: 'dms-context-storage',
    }
  )
);
