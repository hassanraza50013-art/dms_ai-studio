# AI Assistant Instructions for Front-End Development

You are building an Enterprise Resource Planning (ERP) and Business Management System. Follow these guidelines strictly on every request to ensure fast, industry-standard front-end development.

## 1. UI/UX & Design Philosophy
- **Modern Enterprise Aesthetic**: Use a clean, professional, high-contrast, scalable design. 
  - Colors: Subtle grays/slates for backgrounds (`bg-slate-50`, `bg-white`, `dark:bg-slate-900`), strong text contrast (`text-slate-900`, `text-slate-600`), and brand accents (e.g., `text-primary`, `bg-primary`).
  - Spacing & Rhythm: Consistent margins and padding. Use `gap-4`, `p-6`, `m-4` to create breathing room.
  - Borders & Shadows: Use soft shadows (`shadow-sm`, `shadow-md`) and subtle borders (`border-slate-200`, `dark:border-slate-800`) to lift interactive elements.
  - Typography: Use Inter or sans-serif stack. Bold headings (`font-bold`, `text-lg`), legible body text (`text-sm`).

## 2. DRY (Don't Repeat Yourself) & Reusability Architecture
- **Standardized Listing Pages**: All listing pages (e.g., Brands, Categories, Units, Products) MUST use the exact same compositional approach:
  - `<PageHeader />` for titles, breadcrumbs, and standardized "Add New" buttons.
  - `<DataTable />` using `@tanstack/react-table` for data presentation, filtering, and pagination.
  - Quick action buttons (Edit, Delete) in the action column should be structurally identical across the application.
- **Consistent Modals and Forms**:
  - Do NOT inline massive forms inside the listing components or table rows.
  - Create standard standalone form components (e.g., `BrandForm`, `CategoryForm`, `UnitForm`) as slide-out drawers or modal dialogs located in `src/components/modules/inventory/`.
  - Form state management should handle BOTH "Create" and "Edit" modes within the same component, receiving an `initialData` object and an `onSubmit` or `onSuccess` callback.
  - Ensure uniform saving/updating/deleting behavior and similar UI toast notifications across modules.
  - Use `<ConfirmModal />` for all delete/bulk configurations uniformly.
- **Remove Duplication**: When implementing a new resource, heavily reuse the structural patterns of existing entities. Abstract repetitive inline row editors into standard modal-based forms. Avoid redundant boilerplate in each CRUD page.

## 3. Libraries & Tools
- **Framework**: React 18+ (Vite) + TypeScript.
- **Styling**: Tailwind CSS exclusively. No external CSS files for custom styling.
- **Icons**: Use `lucide-react`. Ensure consistent sizing (e.g., `size={18}`).
- **Forms**: Use `react-hook-form` along with `zod` for strict schema validation. Display clear, inline error messages. Button loading states for submissions.
- **State Management**: `zustand` for global state (e.g., auth, permissions, UI toggles).
- **Notifications**: Implement toast notifications (`react-hot-toast` or `sonner`) for success/error feedback.

## 4. API & Data Handling
- **API Proxy**: Always use the provided Vite proxy or `api.js`/`axios` instance to hit `/api_proxy/*` routes for CORS safety.
- **Local Dev Mocking**: While the backend is partially ready, the application implements a robust local fallback via `axiosInstance` interceptors (saving and retrieving from `localStorage`). Ensure all endpoints handle these local intercepts seamlessly.
- **Error Handling**: Gracefully catch and display errors. If an API call fails, show an intuitive toast (e.g., "Failed to load records").
- **Loading States**: Use skeleton loaders or simple spinners (`animate-spin`) while fetching data.

## 5. Security & Permissions
- **Role-Based Access Control (RBAC)**: Check user permissions before displaying restricted UI elements, buttons, or pages. Use the `usePermissions()` hook to control component visibility.

## 6. Code Quality
- **TypeScript**: Strict typing for all props, API payloads, and state forms. Extraneous `any` should be heavily avoided unless strictly necessary for unknown third-party library returns.
- **Maintainability**: Ensure functions are pure where possible, hooks are utilized effectively, and large files are broken down logically.

## 7. Spec-Driven Agentic Workflow
- **Context Gathering**: At the start of a task, always automatically survey affected modules.
- **Parallel Execution**: Where file operations don't collide, run views and setups in parallel.
- **Proactive Resolution**: If you encounter an API error (e.g. 500 DB error on insert), inspect the payload structure, gracefully handle it on the frontend, and add a local cache or retry loop without explicitly halting to ask basic questions.

**Execution Rule**: Before completing a task, review the code against these UI/UX patterns. Ensure the interface feels fast, responsive, avoids duplicate inline form structures, and remains completely native to a premium enterprise dashboard through reusable forms and drawers.
