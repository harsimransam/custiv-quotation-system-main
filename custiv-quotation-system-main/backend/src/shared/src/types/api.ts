export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
  }
  
  export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }
  
  export interface ApiError {
    message: string;
    status: number;
    code?: string;
  }
  
  export interface CurrencyExchangeRate {
    from: string;
    to: string;
    rate: number;
    lastUpdated: Date;
  }
