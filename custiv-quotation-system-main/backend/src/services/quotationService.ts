import { QuotationModel, QuotationDocument } from '../models/Quotation';
import { CreateQuotationDto, UpdateQuotationDto, Quotation,QuotationStatus } from '../shared/src/types/quotation';
import { PaginatedResponse } from '../shared/src/types/api';
import { logger } from '../utils/logger';
import { v4 as uuidv4 } from 'uuid';

export class QuotationService {
  async createQuotation(data: CreateQuotationDto): Promise<QuotationDocument> {
    try {
      // Add unique IDs to items if not present
      const itemsWithIds = data.items.map((item) => ({
        ...item,
        id: uuidv4()
      }));

      const quotation = new QuotationModel({
        ...data,
        items: itemsWithIds
      });

      const savedQuotation = await quotation.save();
      logger.info(`Quotation created: ${savedQuotation._id}`);
      
      return savedQuotation;
    } catch (error) {
      logger.error('Error creating quotation:', error);
      throw new Error('Failed to create quotation');
    }
  }

  async getQuotations(
    page: number = 1,
    limit: number = 10,
    filters?: {
      search?: string;
      status?: string;
      currency?: string;
    }
  ): Promise<PaginatedResponse<Quotation>> {
    try {
      const query: Record<string, any> = {};

      if (filters?.search) {
        query.$or = [
          { clientName: { $regex: filters.search, $options: 'i' } },
          { 'items.partName': { $regex: filters.search, $options: 'i' } }
        ];
      }

      if (filters?.status) {
        query.status = filters.status;
      }

      if (filters?.currency) {
        query.currency = filters.currency;
      }

      const skip = (page - 1) * limit;
      
      const [quotations, total] = await Promise.all([
        QuotationModel.find(query)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .exec(),
        QuotationModel.countDocuments(query)
      ]);

      return {
        data: quotations,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      };
    } catch (error) {
      logger.error('Error fetching quotations:', error);
      throw new Error('Failed to fetch quotations');
    }
  }

  async getQuotationById(id: string): Promise<QuotationDocument | null> {
    try {
      const quotation = await QuotationModel.findById(id);
      return quotation;
    } catch (error) {
      logger.error(`Error fetching quotation ${id}:`, error);
      throw new Error('Failed to fetch quotation');
    }
  }

  async updateQuotation(id: string, data: UpdateQuotationDto): Promise<QuotationDocument | null> {
    try {
      // First get the existing quotation
      const existingQuotation = await QuotationModel.findById(id);
      
      if (!existingQuotation) {
        return null;
      }

      // If items are being updated, ensure they have IDs
      if (data.items) {
        data.items = data.items.map((item) => ({
          ...item,
          id: 'id' in item && item.id ? item.id : uuidv4()
        }));
      }

      // Update the document fields
      Object.assign(existingQuotation, {
        ...data,
        version: existingQuotation.version + 1
      });

      // Save to trigger pre-save middleware
      const updatedQuotation = await existingQuotation.save();
      logger.info(`Quotation updated: ${id}`);

      return updatedQuotation;
    } catch (error) {
      logger.error(`Error updating quotation ${id}:`, error);
      throw new Error('Failed to update quotation');
    }
  }

  async deleteQuotation(id: string): Promise<boolean> {
    try {
      const result = await QuotationModel.findByIdAndDelete(id);
      
      if (result) {
        logger.info(`Quotation deleted: ${id}`);
        return true;
      }
      
      return false;
    } catch (error) {
      logger.error(`Error deleting quotation ${id}:`, error);
      throw new Error('Failed to delete quotation');
    }
  }

  async updateQuotationStatus(id: string, status: QuotationStatus): Promise<QuotationDocument | null> {
    try {
      // Use the same pattern as updateQuotation to ensure middleware runs
      const quotation = await QuotationModel.findById(id);
      
      if (!quotation) {
        return null;
      }

      quotation.status = status;
      const updatedQuotation = await quotation.save();

      logger.info(`Quotation status updated: ${id} -> ${status}`);
      return updatedQuotation;
    } catch (error) {
      logger.error(`Error updating quotation status ${id}:`, error);
      throw new Error('Failed to update quotation status');
    }
  }
}

export const quotationService = new QuotationService();
