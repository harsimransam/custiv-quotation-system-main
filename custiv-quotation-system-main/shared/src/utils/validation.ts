import { z } from 'zod';

const getStartOfDay = (date: Date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

export const quotationItemSchema = z.object({
  partName: z.string().min(1, 'Part name is required').max(100),
  moq: z.number().min(1, 'MOQ must be at least 1'),
  pricingTiers: z.array(z.object({
    quantity: z.number().min(1, 'Quantity must be at least 1'),
    unitPrice: z.number().min(0.01, 'Unit price must be greater than 0')
  })).min(1, 'At least one pricing tier is required')
});

export const createQuotationSchema = z.object({
  clientName: z.string().min(1, 'Client name is required').max(200),
  currency: z.enum(['INR', 'USD']),
  quoteValidity: z.string()
    .transform((str) => new Date(str))
    .refine((date) => {
      const today = getStartOfDay(new Date());
      const validityDate = getStartOfDay(date);
      return validityDate >= today;
    }, {
      message: 'Quote validity must be today or in the future'
    }),
  items: z.array(quotationItemSchema).min(1, 'At least one item is required')
});

export const updateQuotationSchema = createQuotationSchema.partial().extend({
  status: z.enum(['DRAFT', 'SENT', 'ACCEPTED', 'REJECTED', 'EXPIRED']).optional()
});