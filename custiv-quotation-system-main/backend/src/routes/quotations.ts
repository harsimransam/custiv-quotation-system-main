import { Router } from 'express';
import { quotationController } from '../controllers/quotationController';
import { strictRateLimit } from '../middleware/rateLimiter';

const router = Router();

// Get all quotations with pagination and filters
router.get('/', quotationController.getQuotations);

// Get single quotation by ID
router.get('/:id', quotationController.getQuotation);

// Create new quotation
router.post('/', quotationController.createQuotation);

// Update quotation
router.put('/:id', quotationController.updateQuotation);

// Delete quotation
router.delete('/:id', quotationController.deleteQuotation);

// Update quotation status
router.patch('/:id/status', quotationController.updateStatus);

// Generate PDF for quotation
router.get('/:id/pdf', strictRateLimit, quotationController.generatePDF);

// Get currency exchange rate
router.get('/currency/exchange-rate', quotationController.getExchangeRate);

export default router;
