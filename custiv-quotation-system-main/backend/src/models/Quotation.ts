import mongoose, { Schema, Document } from 'mongoose';
import { Quotation as IQuotation, QuotationItem, PricingTier } from '../shared/src/types/quotation';
import { logger } from '../utils/logger';

export interface QuotationDocument extends Omit<IQuotation, '_id'>, Document {
  _id: string;
  __v?: number;
}

const PricingTierSchema = new Schema<PricingTier>({
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  unitPrice: {
    type: Number,
    required: true,
    min: 0.01
  }
}, { _id: false });

const QuotationItemSchema = new Schema<QuotationItem>({
  id: {
    type: String,
    required: true
  },
  partName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  moq: {
    type: Number,
    required: true,
    min: 1
  },
  pricingTiers: {
    type: [PricingTierSchema],
    required: true,
    validate: {
      validator: (tiers: PricingTier[]) => tiers.length > 0,
      message: 'At least one pricing tier is required'
    }
  }
}, { _id: false });

const QuotationSchema = new Schema<QuotationDocument>({
  clientName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  currency: {
    type: String,
    required: true,
    enum: ['INR', 'USD'],
    default: 'INR'
  },
  quoteValidity: {
    type: Date,
    required: true,
    validate: {
      validator: (date: Date) => date > new Date(),
      message: 'Quote validity must be in the future'
    }
  },
  status: {
    type: String,
    required: true,
    enum: ['DRAFT', 'SENT', 'ACCEPTED', 'REJECTED', 'EXPIRED'],
    default: 'DRAFT'
  },
  items: {
    type: [QuotationItemSchema],
    required: true,
    validate: {
      validator: (items: QuotationItem[]) => items.length > 0,
      message: 'At least one quotation item is required'
    }
  },
  totalValue: {
    type: Number,
    min: 0
  },
  version: {
    type: Number,
    required: true,
    default: 1
  }
}, {
  timestamps: true,
  toJSON: {
    transform: (_: any, ret: Record<string, any>) => {
      ret.id = ret._id?.toString();
      if (ret._id) delete ret._id;
      if (ret.__v !== undefined) delete ret.__v;
      return ret;
    }
  }
});

// Indexes for better query performance
QuotationSchema.index({ clientName: 1 });
QuotationSchema.index({ status: 1 });
QuotationSchema.index({ createdAt: -1 });
QuotationSchema.index({ quoteValidity: 1 });

// Calculate total value before saving
QuotationSchema.pre('save', function(next) {
  logger.info('Calculating total value for quotation');
  let totalValue = 0;
  
  this.items.forEach((item: QuotationItem) => {
    logger.info(`Processing item: ${item.partName}, MOQ: ${item.moq}`);
    
    // Find the pricing tier that matches or is just above the MOQ
    const applicableTier = item.pricingTiers
      .sort((a, b) => a.quantity - b.quantity)
      .find(tier => tier.quantity >= item.moq) || item.pricingTiers[0];
    
    const itemValue = item.moq * applicableTier.unitPrice;
    logger.info(`Item ${item.partName}: ${item.moq} units × ${applicableTier.unitPrice} = ${itemValue}`);
    
    totalValue += itemValue;
  });
  
  logger.info(`Final total value: ${totalValue}`);
  this.totalValue = totalValue;
  next();
});

export const QuotationModel = mongoose.model<QuotationDocument>('Quotation', QuotationSchema);
