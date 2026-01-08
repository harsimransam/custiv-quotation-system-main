import { jsPDF } from 'jspdf';
import { QuotationDocument } from '../models/Quotation';
import { QuotationItem, PricingTier } from '../shared/src/types/quotation';
import { logger } from '../utils/logger';

export class PDFService {
  async generatePDF(quotation: QuotationDocument): Promise<Buffer> {
    try {
      logger.info(`Generating PDF for quotation: ${quotation._id}`);
      
      const pdf = new jsPDF();
      
      // Set font
      pdf.setFont('helvetica');
      
      // Header - Company Info
      pdf.setFontSize(24);
      pdf.setTextColor(59, 130, 246); // Blue color
      pdf.text('CUSTIV', 20, 30);
      
      pdf.setFontSize(12);
      pdf.setTextColor(100, 100, 100);
      pdf.text('Digital Contract Manufacturing Platform', 20, 38);
      pdf.text('Bengaluru, Karnataka, India', 20, 45);
      
      // Header - Quote Info (Right side)
      pdf.setFontSize(20);
      pdf.setTextColor(0, 0, 0);
      pdf.text('QUOTATION', 140, 30);
      
      pdf.setFontSize(10);
      pdf.setTextColor(100, 100, 100);
      pdf.text(`Quote ID: ${quotation._id}`, 140, 38);
      pdf.text(`Version: ${quotation.version}`, 140, 45);
      
      // Separator Line
      pdf.setDrawColor(229, 231, 235);
      pdf.line(20, 55, 190, 55);
      
      let yPosition = 70;
      
      // Client Information Section
      pdf.setFontSize(14);
      pdf.setTextColor(0, 0, 0);
      pdf.text('Client Information', 20, yPosition);
      
      yPosition += 10;
      pdf.setFontSize(10);
      pdf.setTextColor(100, 100, 100);
      pdf.text('Client Name:', 20, yPosition);
      pdf.setTextColor(0, 0, 0);
      pdf.text(quotation.clientName, 50, yPosition);
      
      yPosition += 7;
      pdf.setTextColor(100, 100, 100);
      pdf.text('Currency:', 20, yPosition);
      pdf.setTextColor(0, 0, 0);
      pdf.text(quotation.currency, 50, yPosition);
      
      yPosition += 7;
      pdf.setTextColor(100, 100, 100);
      pdf.text('Created:', 20, yPosition);
      pdf.setTextColor(0, 0, 0);
      pdf.text(new Date(quotation.createdAt!).toLocaleDateString(), 50, yPosition);
      
      yPosition += 7;
      pdf.setTextColor(100, 100, 100);
      pdf.text('Valid Until:', 20, yPosition);
      pdf.setTextColor(0, 0, 0);
      pdf.text(new Date(quotation.quoteValidity).toLocaleDateString(), 50, yPosition);
      
      yPosition += 7;
      pdf.setTextColor(100, 100, 100);
      pdf.text('Status:', 20, yPosition);
      
      // Status badge color
      const statusColors = {
        'DRAFT': [146, 64, 14],
        'SENT': [30, 64, 175],
        'ACCEPTED': [6, 95, 70],
        'REJECTED': [153, 27, 27],
        'EXPIRED': [55, 65, 81]
      };
      
      const statusColor = statusColors[quotation.status as keyof typeof statusColors] || [100, 100, 100];
      pdf.setTextColor(statusColor[0], statusColor[1], statusColor[2]);
      pdf.text(quotation.status, 50, yPosition);
      
      yPosition += 20;
      
      // Items Section
      pdf.setFontSize(14);
      pdf.setTextColor(0, 0, 0);
      pdf.text('Quotation Items', 20, yPosition);
      
      yPosition += 15;
      
      // Table Header
      pdf.setFillColor(248, 250, 252);
      pdf.rect(20, yPosition - 5, 170, 10, 'F');
      
      pdf.setFontSize(10);
      pdf.setTextColor(55, 65, 81);
      pdf.text('Part Name', 25, yPosition);
      pdf.text('MOQ', 80, yPosition);
      pdf.text('Pricing Tiers', 110, yPosition);
      
      yPosition += 10;
      
      // Table Items
      quotation.items.forEach((item: QuotationItem, index: number) => {
        // Alternate row background
        if (index % 2 === 0) {
          pdf.setFillColor(249, 250, 251);
          pdf.rect(20, yPosition - 5, 170, 15, 'F');
        }
        
        pdf.setFontSize(10);
        pdf.setTextColor(0, 0, 0);
        
        // Part Name
        pdf.text(item.partName, 25, yPosition);
        
        // MOQ
        pdf.text(`${item.moq} units`, 80, yPosition);
        
        // Pricing Tiers
        let tierY = yPosition;
        item.pricingTiers.forEach((tier: PricingTier, tierIndex: number) => {
          if (tierIndex > 0) tierY += 4;
          pdf.setFontSize(8);
          pdf.setTextColor(100, 100, 100);
          pdf.text(`${tier.quantity} units: ${quotation.currency} ${tier.unitPrice.toFixed(2)}`, 110, tierY);
        });
        
        yPosition += Math.max(15, (item.pricingTiers.length * 4) + 5);
        
        // Check if we need a new page
        if (yPosition > 250) {
          pdf.addPage();
          yPosition = 20;
        }
      });
      
      yPosition += 10;
      
      // Total Section
      pdf.setFillColor(248, 250, 252);
      pdf.rect(20, yPosition, 170, 25, 'F');
      
      pdf.setFontSize(12);
      pdf.setTextColor(0, 0, 0);
      pdf.text('Estimated Total Value:', 130, yPosition + 10);
      
      pdf.setFontSize(16);
      pdf.setTextColor(5, 150, 105); // Green color
      pdf.text(`${quotation.currency} ${quotation.totalValue?.toFixed(2) || '0.00'}`, 130, yPosition + 20);
      
      yPosition += 35;
      
      // Footer Note
      pdf.setFontSize(8);
      pdf.setTextColor(107, 114, 128);
      pdf.text('*Based on minimum quantities. Final pricing may vary based on actual order quantities.', 20, yPosition);
      
      yPosition += 10;
      
      // Footer
      pdf.setDrawColor(229, 231, 235);
      pdf.line(20, yPosition, 190, yPosition);
      
      yPosition += 10;
      pdf.setFontSize(8);
      pdf.setTextColor(107, 114, 128);
      pdf.text(`This quotation is valid until ${new Date(quotation.quoteValidity).toLocaleDateString()}`, 20, yPosition);
      pdf.text(`Generated on ${new Date().toLocaleDateString()} | Custiv Digital Manufacturing Platform`, 20, yPosition + 7);
      
      const pdfBuffer = Buffer.from(pdf.output('arraybuffer'));
      
      logger.info(`PDF generated successfully for quotation: ${quotation._id}`);
      return pdfBuffer;
      
    } catch (error) {
      logger.error(`Error generating PDF for quotation ${quotation._id}:`, error);
      throw new Error('Failed to generate PDF');
    }
  }
}

export const pdfService = new PDFService();