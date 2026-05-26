/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient';
import { useUIStore } from './store/uiStore';
import { DashboardLayout } from './components/layout/DashboardLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import CategoriesPage from './pages/inventory/CategoriesPage';
import BrandsPage from './pages/inventory/BrandsPage';
import BrandModelsPage from './pages/inventory/BrandModelsPage';
import VariationsPage from './pages/inventory/VariationsPage';
import VariationValuesPage from './pages/inventory/VariationValuesPage';
import UnitsPage from './pages/inventory/UnitsPage';
import ProductsPage from './pages/inventory/ProductsPage';
import PriceListsPage from './pages/inventory/PriceListsPage';
import SuppliersPage from './pages/business-contacts/SuppliersPage';
import CustomersPage from './pages/business-contacts/CustomersPage';
import PartnerCategoriesPage from './pages/business-contacts/PartnerCategoriesPage';
import OrganizationPage from './pages/core/OrganizationPage';
import OrganizationsPage from './pages/core/OrganizationsPage';
import BranchesPage from './pages/core/BranchesPage';
import WarehousesPage from './pages/core/WarehousesPage';
import OutletsPage from './pages/core/OutletsPage';
import TaxesPage from './pages/core/TaxesPage';
import FinancialYearsPage from './pages/core/FinancialYearsPage';
import RolesPage from './pages/rbac/RolesPage';
import PermissionsPage from './pages/rbac/PermissionsPage';
import UsersPage from './pages/rbac/UsersPage';
import RoleAssignmentsPage from './pages/rbac/RoleAssignmentsPage';
import PurchaseOrdersPage from './pages/procurement/PurchaseOrdersPage';
import GRNPage from './pages/procurement/GRNPage';
import PurchaseReturnsPage from './pages/procurement/PurchaseReturnsPage';
import SalesOrdersPage from './pages/distribution/SalesOrdersPage';
import InvoicesPage from './pages/distribution/InvoicesPage';
import SalesReturnsPage from './pages/distribution/SalesReturnsPage';
import StockTransfersPage from './pages/logistics/StockTransfersPage';
import StockAdjustmentsPage from './pages/logistics/StockAdjustmentsPage';
import DispatchPage from './pages/logistics/DispatchPage';
import StockLedgerPage from './pages/logistics/StockLedgerPage';
import ReceiptVouchersPage from './pages/finance/ReceiptVouchersPage';
import PaymentVouchersPage from './pages/finance/PaymentVouchersPage';
import LedgerPage from './pages/finance/LedgerPage';
import TrialBalancePage from './pages/finance/TrialBalancePage';
import SalesAnalysisPage from './pages/reports/SalesAnalysisPage';
import InventoryValuationPage from './pages/reports/InventoryValuationPage';
import PnLStatementPage from './pages/reports/PnLStatementPage';
import EmployeesPage from './pages/hr/EmployeesPage';
import DepartmentsPage from './pages/hr/DepartmentsPage';
import AttendancePage from './pages/hr/AttendancePage';
import PayrollPage from './pages/hr/PayrollPage';
import GovernancePage from './pages/governance/GovernancePage';
import AuditLogsPage from './pages/governance/AuditLogsPage';
import UserProfilePage from './pages/profile/UserProfilePage';

import { EmptyState } from './components/ui/EmptyState';

// Placeholder pages for demonstration
const PlaceholderPage = ({ title }: { title: string }) => (
  <div className="p-4 lg:p-8">
    <EmptyState title={title} />
  </div>
);

export default function App() {
  const { theme } = useUIStore();

  React.useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected Routes */}
          <Route path="/" element={<DashboardLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            
            {/* Inventory Module */}
            <Route path="inventory">
              <Route index element={<Navigate to="products" replace />} />
              <Route path="categories" element={<CategoriesPage />} />
              <Route path="brands" element={<BrandsPage />} />
              <Route path="brand-models" element={<BrandModelsPage />} />
              <Route path="variations" element={<VariationsPage />} />
              <Route path="variation-values" element={<VariationValuesPage />} />
              <Route path="units" element={<UnitsPage />} />
              <Route path="products" element={<ProductsPage />} />
              <Route path="price-lists" element={<PriceListsPage />} />
            </Route>

            {/* Business Contacts Module */}
            <Route path="business-contacts">
              <Route index element={<Navigate to="suppliers" replace />} />
              <Route path="partner-categories" element={<PartnerCategoriesPage />} />
              <Route path="suppliers" element={<SuppliersPage />} />
              <Route path="customers" element={<CustomersPage />} />
            </Route>

            {/* Core Settings Module */}
            <Route path="core">
              <Route index element={<Navigate to="organizations" replace />} />
              <Route path="organizations" element={<OrganizationsPage />} />
              <Route path="organization" element={<OrganizationPage />} />
              <Route path="branches" element={<BranchesPage />} />
              <Route path="warehouses" element={<WarehousesPage />} />
              <Route path="outlets" element={<OutletsPage />} />
              <Route path="taxes" element={<TaxesPage />} />
              <Route path="financial-years" element={<FinancialYearsPage />} />
            </Route>

            {/* RBAC Module */}
            <Route path="rbac">
              <Route index element={<Navigate to="users" replace />} />
              <Route path="roles" element={<RolesPage />} />
              <Route path="permissions" element={<PermissionsPage />} />
              <Route path="users" element={<UsersPage />} />
              <Route path="assignments" element={<RoleAssignmentsPage />} />
            </Route>

            {/* Transactions & Finance Modules */}
            <Route path="procurement">
              <Route index element={<Navigate to="purchase-orders" replace />} />
              <Route path="purchase-orders" element={<PurchaseOrdersPage />} />
              <Route path="grn" element={<GRNPage />} />
              <Route path="purchase-returns" element={<PurchaseReturnsPage />} />
            </Route>

            <Route path="distribution">
              <Route index element={<Navigate to="sales-orders" replace />} />
              <Route path="sales-orders" element={<SalesOrdersPage />} />
              <Route path="invoices" element={<InvoicesPage />} />
              <Route path="sales-returns" element={<SalesReturnsPage />} />
            </Route>

            <Route path="logistics">
              <Route index element={<Navigate to="transfers" replace />} />
              <Route path="transfers" element={<StockTransfersPage />} />
              <Route path="adjustments" element={<StockAdjustmentsPage />} />
              <Route path="dispatch" element={<DispatchPage />} />
              <Route path="stock-ledger" element={<StockLedgerPage />} />
            </Route>

            <Route path="finance">
              <Route index element={<Navigate to="receipt-vouchers" replace />} />
              <Route path="receipt-vouchers" element={<ReceiptVouchersPage />} />
              <Route path="payment-vouchers" element={<PaymentVouchersPage />} />
              <Route path="ledger" element={<LedgerPage />} />
              <Route path="trial-balance" element={<TrialBalancePage />} />
            </Route>

            <Route path="reports">
              <Route index element={<Navigate to="sales" replace />} />
              <Route path="sales" element={<SalesAnalysisPage />} />
              <Route path="inventory" element={<InventoryValuationPage />} />
              <Route path="profit-loss" element={<PnLStatementPage />} />
            </Route>
            
            <Route path="hr">
              <Route index element={<Navigate to="employees" replace />} />
              <Route path="employees" element={<EmployeesPage />} />
              <Route path="departments" element={<DepartmentsPage />} />
              <Route path="attendance" element={<AttendancePage />} />
              <Route path="payroll" element={<PayrollPage />} />
            </Route>

            {/* Other routes */}
            <Route path="governance">
              <Route index element={<GovernancePage />} />
              <Route path="audit-logs" element={<AuditLogsPage />} />
            </Route>
            <Route path="profile" element={<UserProfilePage />} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" />
    </QueryClientProvider>
  );
}

