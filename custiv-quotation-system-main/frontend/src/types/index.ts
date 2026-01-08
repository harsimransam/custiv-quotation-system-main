// Backend API Response Wrapper
export interface BackendResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
}

// Types matching your backend API structure exactly
export interface PricingTier {
  quantity: number;
  unitPrice: number;
}

export interface QuotationItem {
  id?: string; // Backend generates this
  partName: string;
  moq: number;
  pricingTiers: PricingTier[];
}

export interface Quotation {
  id?: string; // Backend uses 'id' not '_id'
  _id?: string; // Keep for compatibility
  clientName: string;
  currency: 'INR' | 'USD';
  quoteValidity: string; // ISO date string as per your API
  status?: 'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED';
  items: QuotationItem[];
  version?: number;
  createdAt?: string;
  updatedAt?: string;
  totalValue?: number;
}

// Request types (what we send to backend)
export interface CreateQuotationRequest {
  clientName: string;
  currency: 'INR' | 'USD';
  quoteValidity: string;
  items: Omit<QuotationItem, 'id'>[]; // Backend generates IDs
}

export interface UpdateQuotationRequest extends Partial<CreateQuotationRequest> {
  status?: 'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED';
}

// Backend's exact list response format
export interface QuotationListData {
  data: Quotation[]; // Your backend returns { data: { data: [...] } }
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CurrencyExchangeResponse {
  from: string;
  to: string;
  rate: number;
  timestamp: string;
}

// Filter types for quotation list
export interface QuotationFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  currency?: string;
}

// UI specific types
export interface ApiError {
  message: string;
  status?: number;
  code?: string;
}

export interface LoadingState {
  isLoading: boolean;
  error: string | null;
}

export interface Toast {
  id: string;
  title: string;
  description?: string;
  type: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
}
