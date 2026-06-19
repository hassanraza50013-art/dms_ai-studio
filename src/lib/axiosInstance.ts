/// <reference types="vite/client" />
import axios, { AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api_proxy',
  timeout: 30000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

const USE_LOCAL_MOCK = false; // Legacy flag, now we use smart fallback

// Helper for local mock collection names
const getCollectionKey = (url: string) => {
  const cleanedUrl = url.replace(/^\/?(api_proxy|api)\//, '').split('?')[0];
  const parts = cleanedUrl.split('/').filter(Boolean);
  if (parts.length === 1) return parts[0];
  if (parts.length === 2) return parts[0];
  if (parts.length >= 3) return `${parts[0]}_${parts[1]}_${parts[2]}`;
  return parts.join('_');
};

const getIdFromUrl = (url: string): string | number | null => {
  const cleanedUrl = url.replace(/^\/?(api_proxy|api)\//, '').split('?')[0];
  const parts = cleanedUrl.split('/').filter(Boolean);
  if (parts.length === 2 && !isNaN(Number(parts[1]))) return Number(parts[1]);
  if (parts.length === 4 && !isNaN(Number(parts[3]))) return Number(parts[3]);
  return null;
};

/* Request Interceptor */
api.interceptors.request.use((config) => {
  const { token, user } = useAuthStore.getState();

  // Add Authorization header
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Add context headers from user's active_context
  if (user?.active_context) {
    if (user.active_context.organization_id) config.headers['X-Organization-Id'] = user.active_context.organization_id.toString();
    if (user.active_context.branch_id) config.headers['X-Branch-Id'] = user.active_context.branch_id.toString();
    if (user.active_context.warehouse_id) config.headers['X-Warehouse-Id'] = user.active_context.warehouse_id.toString();
    if (user.active_context.outlet_id) config.headers['X-Outlet-Id'] = user.active_context.outlet_id.toString();
  } else if (user) {
    const isSuperAdmin = !!useAuthStore.getState().abilities?.roles?.some(r => r === 'super-admin' || r === 'super_admin');
    if (isSuperAdmin && !config.headers['X-Organization-Id']) {
      // Fallback: provide a default organization context for super admin creations if none exist
      config.headers['X-Organization-Id'] = '1';
    }
  }

  return config;
});

/* Response Interceptor */
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    // 401 - Unauthorized
    if (error.response?.status === 401) {
      let failedRequestToken = null;
      if (error.config?.headers) {
        failedRequestToken = error.config.headers.Authorization || error.config.headers.authorization;
        if (typeof failedRequestToken === 'function') {
           // @ts-ignore
           failedRequestToken = error.config.headers.get('Authorization');
        } else if (typeof error.config.headers.get === 'function') {
           failedRequestToken = error.config.headers.get('Authorization');
        }
      }
      const currentAuthToken = useAuthStore.getState().token;
      
      console.log('401 Error Intercepted:', {
        url: error.config?.url,
        failedRequestToken: typeof failedRequestToken === 'string' ? failedRequestToken.substring(0, 20) : failedRequestToken,
        currentAuthToken: currentAuthToken ? currentAuthToken.substring(0, 13) : null,
      });

      // If the request that failed used an OLD token, do not log the user out.
      if (failedRequestToken && currentAuthToken && failedRequestToken !== `Bearer ${currentAuthToken}`) {
        console.warn('Ignoring 401: Failed request used an old token.');
        return Promise.reject(error);
      }

      // Delay logout slightly to catch race conditions where a new token is being set
      setTimeout(() => {
        const latestToken = useAuthStore.getState().token;
        if (!failedRequestToken || !latestToken || failedRequestToken === `Bearer ${latestToken}`) {
          toast.error(`Session expired. Please log in again.`);
          useAuthStore.getState().clearAuth();
          if (window.location.pathname !== '/login') {
            window.location.href = '/login';
          }
        } else {
          console.warn('Ignoring delayed 401: Token was rotated in the meantime.');
        }
      }, 1000);

      // Prevent downstream catch blocks from executing immediately
      return new Promise(() => {});
    }

    // 403 - Forbidden
    if (error.response?.status === 403) {
      toast.error('You do not have permission to perform this action');
    }

    // 422 - Validation Error
    if (error.response?.status === 422) {
      const data = error.response.data as any;
      if (data.errors) {
        Object.values(data.errors).forEach((errs: any) => {
          errs.forEach((e: string) => toast.error(e));
        });
      } else {
        toast.error(data.message || 'Validation failed');
      }
    }

    return Promise.reject(error);
  }
);

export default api;
