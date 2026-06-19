# Massive Upgradation Plan

## Overview
This plan outlines the steps required to align the front-end Inventory modules with the backend API specifications defined in `insomnia.yaml` and `endpoints.txt`.

## Module Upgrades

### 1. Categories
- **Endpoints:** GET `/categories`, POST `/categories`, PUT `/categories/{id}`, DELETE `/categories/{id}`
- **Payload:** `name`, `slug`, `description`, `parent_id`, `is_active`
- **Action:** Ensure `CategoryForm` handles `description`, `parent_id`, properly formatted `slug`. Ensure `DataTable` lists relevant columns.

### 2. Brands
- **Endpoints:** GET `/brands`, POST `/brands`, PUT `/brands/{id}`, DELETE `/brands/{id}`
- **Payload:** `name`, `slug`
- **Action:** Fix missing status circle if applicable. Adjust listing and forms.

### 3. Brand Models
- **Endpoints:** GET `/brands/{id}/models`, POST `/brands/{id}/models`, PUT `/brands/{id}/models/{id}`, DELETE `/brand_models/{id}`
- **Payload:** `models` array (for POST), `name`, `slug`, `series`, `is_active` (for PUT)
- **Action:** Fix DELETE endpoint URL. Fix POST array mapping.

### 4. Variations
- **Endpoints:** GET `/variations`, POST `/variations`, PUT `/variations/{id}`, DELETE `/variations/{id}`
- **Payload:** `name`, `short_name`, `has_multiple`
- **Action:** Fix form fields (add short_name instead of values array).

### 5. Variation Values
- **Endpoints:** GET `/variations/{id}/values`, POST `/variations/{id}/values`, PUT `/variations/{id}/values/{id}`, DELETE `/variation-values/{id}`
- **Payload:** `values` array for POST (`value`, `color_code`). Single object for PUT (`value`, `color_code`).
- **Action:** Fix DELETE endpoint to `/variation-values/{id}`. Ensure the correct payload mapping.

### 6. Units (Unit of Measurements)
- **Endpoints:** GET `/units`, POST `/units`, PUT `/units/{id}`, DELETE `/units/{id}`
- **Payload:** `name`, `short_name`, `allow_decimal`
- **Action:** Ensure form matches the payload exactly.

### 7. Products
- **Endpoints:** GET `/products`, POST `/products` (multipart/form-data), DELETE `/products/{id}`
- **Payload:** Complex structural mapping involving variants, variation_value_ids, units, base factors, images.
- **Action:** Overhaul `ProductForm` to meet the spec with variants array and relationship mapping.

## Method
- Apply the reusable `Form` components with unified slide-out or modal structure.
- Align `DataTable` columns gracefully.
- Handle `selected` vs `null` initialization cleanly.
