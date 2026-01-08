export const CURRENCIES = {
    INR: 'INR',
    USD: 'USD'
  } as const;
  
  export const QUOTATION_STATUSES = {
    DRAFT: 'DRAFT',
    SENT: 'SENT',
    ACCEPTED: 'ACCEPTED',
    REJECTED: 'REJECTED',
    EXPIRED: 'EXPIRED'
  } as const;
  
  export const API_ENDPOINTS = {
    QUOTATIONS: '/api/quotations',
    HEALTH: '/api/health',
    CURRENCY: '/api/currency'
  } as const;
  
  export const VALIDATION_MESSAGES = {
    REQUIRED: 'This field is required',
    INVALID_EMAIL: 'Please enter a valid email address',
    INVALID_DATE: 'Please enter a valid date',
    MIN_LENGTH: (min: number) => `Minimum ${min} characters required`,
    MAX_LENGTH: (max: number) => `Maximum ${max} characters allowed`,
    POSITIVE_NUMBER: 'Must be a positive number'
  } as const;