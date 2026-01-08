import { Request, Response, NextFunction } from 'express';
import { quotationService } from '../services/quotationService';
import { pdfService } from '../services/pdfService';
import { currencyService } from '../services/currencyService';
import { createQuotationSchema, updateQuotationSchema } from '../shared/src/utils/validation';
import { logger } from '../utils/logger';

export class QuotationController {
  async createQuotation(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = createQuotationSchema.parse(req.body);
      const quotation = await quotationService.createQuotation(validatedData);
      
      res.status(201).json({
        success: true,
        data: quotation,
        message: 'Quotation created successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  async getQuotations(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const filters = {
        search: req.query.search as string,
        status: req.query.status as string,
        currency: req.query.currency as string
      };

      const result = await quotationService.getQuotations(page, limit, filters);
      
      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  async getQuotation(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const quotation = await quotationService.getQuotationById(id);
      
      if (!quotation) {
        return res.status(404).json({
          success: false,
          message: 'Quotation not found'
        });
      }
      
      res.json({
        success: true,
        data: quotation
      });
    } catch (error) {
      next(error);
    }
  }

  async updateQuotation(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const validatedData = updateQuotationSchema.parse(req.body);
      
      const quotation = await quotationService.updateQuotation(id, validatedData);
      
      if (!quotation) {
        return res.status(404).json({
          success: false,
          message: 'Quotation not found'
        });
      }
      
      res.json({
        success: true,
        data: quotation,
        message: 'Quotation updated successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteQuotation(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const deleted = await quotationService.deleteQuotation(id);
      
      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: 'Quotation not found'
        });
      }
      
      res.json({
        success: true,
        message: 'Quotation deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  async generatePDF(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const quotation = await quotationService.getQuotationById(id);
      
      if (!quotation) {
        return res.status(404).json({
          success: false,
          message: 'Quotation not found'
        });
      }
      
      const pdfBuffer = await pdfService.generatePDF(quotation);
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="quotation-${quotation._id}.pdf"`);
      res.send(pdfBuffer);
      
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      if (!['DRAFT', 'SENT', 'ACCEPTED', 'REJECTED', 'EXPIRED'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid status'
        });
      }
      
      const quotation = await quotationService.updateQuotationStatus(id, status);
      
      if (!quotation) {
        return res.status(404).json({
          success: false,
          message: 'Quotation not found'
        });
      }
      
      res.json({
        success: true,
        data: quotation,
        message: 'Quotation status updated successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  async getExchangeRate(req: Request, res: Response, next: NextFunction) {
    try {
      const { from, to } = req.query;
      
      if (!from || !to) {
        return res.status(400).json({
          success: false,
          message: 'Both from and to currencies are required'
        });
      }
      
      const rate = await currencyService.getExchangeRate(from as string, to as string);
      
      res.json({
        success: true,
        data: {
          from,
          to,
          rate,
          timestamp: new Date().toISOString()
        }
      });
    } catch (error) {
      next(error);
    }
  }
}

export const quotationController = new QuotationController();
