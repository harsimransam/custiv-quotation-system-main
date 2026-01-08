import { apiService } from './api';
import { 
  Quotation, 
  CreateQuotationRequest, 
  UpdateQuotationRequest,
  QuotationFilters,
  CurrencyExchangeResponse,
  BackendResponse,
  QuotationListData
} from '@/types';

class QuotationService {
  // Test backend connection
  async testConnection(): Promise<boolean> {
    try {
      // Try to hit the quotations endpoint to test connection
      await apiService.get<BackendResponse<QuotationListData>>('/quotations?limit=1');
      return true;
    } catch (error) {
      console.error('‚ùå Backend connection failed:', error);
      return false;
    }
  }

  // GET /api/quotations - List quotations with filters
  async getQuotations(filters: QuotationFilters = {}): Promise<{
    quotations: Quotation[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    try {
      const params: Record<string, any> = {};
      
      // Add only defined filters (matching your API exactly)
      if (filters.page !== undefined) params.page = filters.page;
      if (filters.limit !== undefined) params.limit = filters.limit;
      if (filters.search && filters.search.trim()) params.search = filters.search.trim();
      if (filters.status && filters.status.trim()) params.status = filters.status.trim();
      if (filters.currency && filters.currency.trim()) params.currency = filters.currency.trim();

      console.log('Ì¥ç Fetching quotations with filters:', params);
      
      const response = await apiService.get<BackendResponse<QuotationListData>>('/quotations', params);
      
      console.log('Ì≥• Raw API response:', response);
      
      // Handle your exact backend format: { success: true, data: { data: [...], total: 4, page: 1, ... } }
      if (!response.success || !response.data) {
        throw new Error('Invalid response format from backend');
      }

      const quotations = response.data.data || [];
      const pagination = {
        page: response.data.page || filters.page || 1,
        limit: response.data.limit || filters.limit || 10,
        total: response.data.total || 0,
        totalPages: response.data.totalPages || 1
      };

      console.log('‚úÖ Quotations processed:', { count: quotations.length, pagination });
      
      return {
        quotations: quotations as Quotation[],
        pagination
      };
    } catch (error) {
      console.error('‚ùå Failed to fetch quotations:', error);
      throw error;
    }
  }

  // GET /api/quotations/:id - Get single quotation
  async getQuotation(id: string): Promise<Quotation> {
    try {
      console.log('Ì¥ç Fetching quotation:', id);
      const response = await apiService.get<BackendResponse<Quotation>>(`/quotations/${id}`);
      
      console.log('Ì≥• Raw quotation response:', response);
      
      if (!response.success || !response.data) {
        throw new Error('Invalid response format from backend');
      }
      
      console.log('‚úÖ Quotation fetched:', response.data);
      return response.data;
    } catch (error) {
      console.error('‚ùå Failed to fetch quotation:', error);
      throw error;
    }
  }

  // POST /api/quotations - Create new quotation
  async createQuotation(data: CreateQuotationRequest): Promise<Quotation> {
    try {
      console.log('Ì∂ï Creating quotation:', data);
      
      // Ensure date is in ISO format and items don't have IDs (backend generates them)
      const requestData = {
        ...data,
        quoteValidity: new Date(data.quoteValidity).toISOString(),
        items: data.items.map(({ id, ...item }) => item) // Remove any client-side IDs
      };
      
      console.log('Ì≥§ Sending to backend:', requestData);
      
      const response = await apiService.post<BackendResponse<Quotation>>('/quotations', requestData);
      
      console.log('Ì≥• Create response:', response);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Invalid response format from backend');
      }
      
      console.log('‚úÖ Quotation created:', response.data);
      return response.data;
    } catch (error) {
      console.error('‚ùå Failed to create quotation:', error);
      throw error;
    }
  }

  // PUT /api/quotations/:id - Update quotation
  async updateQuotation(id: string, data: UpdateQuotationRequest): Promise<Quotation> {
    try {
      console.log('Ì≥ù Updating quotation:', id, data);
      
      // Ensure date is in ISO format if provided
      const requestData = {
        ...data,
        ...(data.quoteValidity && { quoteValidity: new Date(data.quoteValidity).toISOString() }),
        ...(data.items && { items: data.items.map(({ id, ...item }) => item) }) // Remove client-side IDs
      };
      
      console.log('Ì≥§ Sending update to backend:', requestData);
      
      const response = await apiService.put<BackendResponse<Quotation>>(`/quotations/${id}`, requestData);
      
      console.log('Ì≥• Update response:', response);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Invalid response format from backend');
      }
      
      console.log('‚úÖ Quotation updated:', response.data);
      return response.data;
    } catch (error) {
      console.error('‚ùå Failed to update quotation:', error);
      throw error;
    }
  }

  // PATCH /api/quotations/:id/status - Update quotation status
  async updateQuotationStatus(id: string, status: string): Promise<Quotation> {
    try {
      console.log('Ì¥Ñ Updating quotation status:', id, status);
      
      const response = await apiService.patch<BackendResponse<Quotation>>(`/quotations/${id}/status`, { status });
      
      console.log('Ì≥• Status update response:', response);
      
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Invalid response format from backend');
      }
      
      console.log('‚úÖ Quotation status updated:', response.data);
      return response.data;
    } catch (error) {
      console.error('‚ùå Failed to update quotation status:', error);
      throw error;
    }
  }

  // DELETE /api/quotations/:id - Delete quotation
  async deleteQuotation(id: string): Promise<void> {
    try {
      console.log('Ì∑ëÔ∏è Deleting quotation:', id);
      await apiService.delete<BackendResponse<any>>(`/quotations/${id}`);
      console.log('‚úÖ Quotation deleted');
    } catch (error) {
      console.error('‚ùå Failed to delete quotation:', error);
      throw error;
    }
  }

  // GET /api/quotations/:id/pdf - Download PDF
  async downloadPDF(id: string, clientName: string): Promise<void> {
    try {
      console.log('Ì≥Ñ Downloading PDF for quotation:', id);
      const filename = `quotation-${clientName.replace(/\s+/g, '-')}-${id}.pdf`;
      await apiService.downloadPDF(`/quotations/${id}/pdf`, filename);
      console.log('‚úÖ PDF downloaded');
    } catch (error) {
      console.error('‚ùå Failed to download PDF:', error);
      throw error;
    }
  }

  // GET /api/quotations/currency/exchange-rate - Get exchange rate
  async getExchangeRate(from: string, to: string): Promise<CurrencyExchangeResponse> {
    try {
      console.log('Ì≤± Getting exchange rate:', from, 'to', to);
      
      const response = await apiService.get<BackendResponse<CurrencyExchangeResponse>>('/quotations/currency/exchange-rate', {
        from,
        to
      });
      
      console.log('Ì≥• Exchange rate response:', response);
      
      if (!response.success || !response.data) {
        throw new Error('Invalid response format from backend');
      }
      
      console.log('‚úÖ Exchange rate fetched:', response.data);
      return response.data;
    } catch (error) {
      console.error('‚ùå Failed to get exchange rate:', error);
      throw error;
    }
  }
}

export const quotationService = new QuotationService();
