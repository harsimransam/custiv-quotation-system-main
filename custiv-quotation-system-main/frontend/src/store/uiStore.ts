import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { Toast } from '@/types';

interface UIState {
  // Mobile menu
  isMobileMenuOpen: boolean;
  
  // Toasts
  toasts: Toast[];
  
  // Modals
  isDeleteDialogOpen: boolean;
  deleteDialogItem: { id: string; name: string } | null;
  
  // Actions
  toggleMobileMenu: () => void;
  setMobileMenuOpen: (open: boolean) => void;
  
  // Toast actions
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;
  
  // Dialog actions
  openDeleteDialog: (item: { id: string; name: string }) => void;
  closeDeleteDialog: () => void;
}

export const useUIStore = create<UIState>()(
  devtools(
    (set, get) => ({
      // Initial state
      isMobileMenuOpen: false,
      toasts: [],
      isDeleteDialogOpen: false,
      deleteDialogItem: null,

      // Actions
      toggleMobileMenu: () => {
        set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen }));
      },

      setMobileMenuOpen: (open) => {
        set({ isMobileMenuOpen: open });
      },

      addToast: (toast) => {
        const id = Math.random().toString(36).substring(2, 15);
        const newToast = { ...toast, id };
        
        set((state) => ({
          toasts: [...state.toasts, newToast],
        }));

        // Auto-remove toast after duration
        setTimeout(() => {
          get().removeToast(id);
        }, toast.duration || 5000);
      },

      removeToast: (id) => {
        set((state) => ({
          toasts: state.toasts.filter((toast) => toast.id !== id),
        }));
      },

      clearToasts: () => {
        set({ toasts: [] });
      },

      openDeleteDialog: (item) => {
        set({
          isDeleteDialogOpen: true,
          deleteDialogItem: item,
        });
      },

      closeDeleteDialog: () => {
        set({
          isDeleteDialogOpen: false,
          deleteDialogItem: null,
        });
      },
    }),
    {
      name: 'ui-store',
    }
  )
);
