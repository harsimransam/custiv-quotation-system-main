import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { quotationService } from '@/services/quotationService';
import { 
  Quotation, 
  CreateQuotationRequest, 
  UpdateQuotationRequest,
  QuotationFilters 
} from '@/types';

interface QuotationState {
  // Data
  quotations: Quotation[];
  currentQuotation: Quotation | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  
  // Loading states
  isLoading: boolean;
  isCreating: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
  
  // Error states
  error: string | null;
  
  // Filters
  filters: QuotationFilters;
  
  // Actions
  setFilters: (filters: Partial<QuotationFilters>) => void;
  fetchQuotations: () => Promise<void>;
  fetchQuotation: (id: string) => Promise<void>;
  createQuotation: (data: CreateQuotationRequest) => Promise<Quotation>;
  updateQuotation: (id: string, data: UpdateQuotationRequest) => Promise<Quotation>;
  deleteQuotation: (id: string) => Promise<void>;
  updateQuotationStatus: (id: string, status: string) => Promise<void>;
  downloadPDF: (id: string, clientName: string) => Promise<void>;
  clearError: () => void;
  clearCurrentQuotation: () => void;
  reset: () => void;
}

export const useQuotationStore = create<QuotationState>()(
  devtools(
    (set, get) => ({
      // Initial state
      quotations: [],
      currentQuotation: null,
      pagination: {
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
      },
      isLoading: false,
      isCreating: false,
      isUpdating: false,
      isDeleting: false,
      error: null,
      filters: {
        page: 1,
        limit: 10,
        search: '',
        status: '',
        currency: '',
      },

      // Actions
      setFilters: (newFilters) => {
        set((state) => ({
          filters: { ...state.filters, ...newFilters }
        }));
        
        // Debounce the fetch to prevent too many calls
        setTimeout(() => {
          get().fetchQuotations();
        }, 100);
      },

      fetchQuotations: async () => {
        const currentState = get();
        if (currentState.isLoading) return;
        
        set({ isLoading: true, error: null });
        try {
          console.log('í´ Store: Fetching quotations with filters:', currentState.filters);
          const response = await quotationService.getQuotations(currentState.filters);
          
          set({
            quotations: response.quotations || [],
            pagination: response.pagination || {
              page: 1,
              limit: 10,
              total: 0,
              totalPages: 0,
            },
            isLoading: false,
          });
          
          console.log('âœ… Store: Quotations updated in state:', response.quotations?.length || 0);
        } catch (error: any) {
          console.error('âŒ Store: Failed to fetch quotations:', error);
          set({ 
            error: error.message || 'Failed to fetch quotations',
            isLoading: false,
            quotations: []
          });
        }
      },

      fetchQuotation: async (id: string) => {
        set({ isLoading: true, error: null });
        try {
          console.log('í´ Store: Fetching quotation:', id);
          const quotation = await quotationService.getQuotation(id);
          set({ currentQuotation: quotation, isLoading: false });
          console.log('âœ… Store: Current quotation updated');
        } catch (error: any) {
          console.error('âŒ Store: Failed to fetch quotation:', error);
          set({ 
            error: error.message || 'Failed to fetch quotation',
            isLoading: false 
          });
        }
      },

      createQuotation: async (data: CreateQuotationRequest) => {
        set({ isCreating: true, error: null });
        try {
          console.log('í¶• Store: Creating quotation:', data);
          const newQuotation = await quotationService.createQuotation(data);
          
          set((state) => ({
            quotations: [newQuotation, ...state.quotations],
            isCreating: false,
          }));
          
          console.log('âœ… Store: Quotation created and added to state');
          return newQuotation;
        } catch (error: any) {
          console.error('âŒ Store: Failed to create quotation:', error);
          set({ 
            error: error.message || 'Failed to create quotation',
            isCreating: false 
          });
          throw error;
        }
      },

      updateQuotation: async (id: string, data: UpdateQuotationRequest) => {
        set({ isUpdating: true, error: null });
        try {
          console.log('í³ Store: Updating quotation:', id, data);
          const updatedQuotation = await quotationService.updateQuotation(id, data);
          
          set((state) => ({
            quotations: state.quotations.map((q) => {
              const quotationId = q.id || q._id;
              return quotationId === id ? updatedQuotation : q;
            }),
            currentQuotation: state.currentQuotation && (state.currentQuotation.id === id || state.currentQuotation._id === id) 
              ? updatedQuotation 
              : state.currentQuotation,
            isUpdating: false,
          }));
          
          console.log('âœ… Store: Quotation updated in state');
          return updatedQuotation;
        } catch (error: any) {
          console.error('âŒ Store: Failed to update quotation:', error);
          set({ 
            error: error.message || 'Failed to update quotation',
            isUpdating: false 
          });
          throw error;
        }
      },

      deleteQuotation: async (id: string) => {
        set({ isDeleting: true, error: null });
        try {
          console.log('í·‘ï¸ Store: Deleting quotation:', id);
          await quotationService.deleteQuotation(id);
          
          set((state) => ({
            quotations: state.quotations.filter((q) => {
              const quotationId = q.id || q._id;
              return quotationId !== id;
            }),
            currentQuotation: state.currentQuotation && (state.currentQuotation.id === id || state.currentQuotation._id === id)
              ? null 
              : state.currentQuotation,
            isDeleting: false,
          }));
          
          console.log('âœ… Store: Quotation deleted from state');
        } catch (error: any) {
          console.error('âŒ Store: Failed to delete quotation:', error);
          set({ 
            error: error.message || 'Failed to delete quotation',
            isDeleting: false 
          });
          throw error;
        }
      },

      updateQuotationStatus: async (id: string, status: string) => {
        set({ isUpdating: true, error: null });
        try {
          console.log('í´„ Store: Updating status:', id, status);
          const updatedQuotation = await quotationService.updateQuotationStatus(id, status);
          
          set((state) => ({
            quotations: state.quotations.map((q) => {
              const quotationId = q.id || q._id;
              return quotationId === id ? updatedQuotation : q;
            }),
            currentQuotation: state.currentQuotation && (state.currentQuotation.id === id || state.currentQuotation._id === id)
              ? updatedQuotation 
              : state.currentQuotation,
            isUpdating: false,
          }));
          
          console.log('âœ… Store: Quotation status updated in state');
        } catch (error: any) {
          console.error('âŒ Store: Failed to update status:', error);
          set({ 
            error: error.message || 'Failed to update status',
            isUpdating: false 
          });
          throw error;
        }
      },

      downloadPDF: async (id: string, clientName: string) => {
        try {
          console.log('í³„ Store: Downloading PDF:', id, clientName);
          await quotationService.downloadPDF(id, clientName);
          console.log('âœ… Store: PDF download initiated');
        } catch (error: any) {
          console.error('âŒ Store: Failed to download PDF:', error);
          set({ error: error.message || 'Failed to download PDF' });
          throw error;
        }
      },

      clearError: () => set({ error: null }),
      clearCurrentQuotation: () => set({ currentQuotation: null }),
      reset: () => set({
        quotations: [],
        currentQuotation: null,
        pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
        isLoading: false,
        isCreating: false,
        isUpdating: false,
        isDeleting: false,
        error: null,
        filters: { page: 1, limit: 10, search: '', status: '', currency: '' },
      }),
    }),
    {
      name: 'quotation-store',
    }
  )
);
