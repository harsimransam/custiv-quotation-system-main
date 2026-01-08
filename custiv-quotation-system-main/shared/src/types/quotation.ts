export interface PricingTier {
    quantity: number;
    unitPrice: number;
  }
  
  export interface QuotationItem {
    id: string;
    partName: string;
    moq: number;
    pricingTiers: PricingTier[];
  }
  
  export interface Quotation {
    _id?: string;
    clientName: string;
    currency: 'INR' | 'USD';
    quoteValidity: Date;
    status: QuotationStatus;
    items: QuotationItem[];
    totalValue?: number;
    createdAt?: Date;
    updatedAt?: Date;
    version: number;
  }
  
  export type QuotationStatus = 'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED';
  
  export interface CreateQuotationDto {
    clientName: string;
    currency: 'INR' | 'USD';
    quoteValidity: Date;
    items: Omit<QuotationItem, 'id'>[];
  }
  
  export interface UpdateQuotationDto extends Partial<CreateQuotationDto> {
    status?: QuotationStatus;
  }