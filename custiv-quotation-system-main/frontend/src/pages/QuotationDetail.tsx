import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Edit, 
  Download, 
  Calendar, 
  DollarSign, 
  Package,
  User,
  FileText,
  Clock,
  CheckCircle,
  Send,
  XCircle,
  MoreVertical
} from 'lucide-react';
import { quotationService } from '@/services/quotationService';
import { useUIStore } from '@/store/uiStore';
import { Quotation } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const statusConfig = {
  DRAFT: { 
    label: 'Draft', 
    className: 'bg-gray-100 text-gray-800 border-gray-200',
    icon: FileText 
  },
  SENT: { 
    label: 'Sent', 
    className: 'bg-blue-100 text-blue-800 border-blue-200',
    icon: Send 
  },
  ACCEPTED: { 
    label: 'Accepted', 
    className: 'bg-green-100 text-green-800 border-green-200',
    icon: CheckCircle 
  },
  REJECTED: { 
    label: 'Rejected', 
    className: 'bg-red-100 text-red-800 border-red-200',
    icon: XCircle 
  },
  EXPIRED: { 
    label: 'Expired', 
    className: 'bg-orange-100 text-orange-800 border-orange-200',
    icon: Clock 
  }
};

const QuotationDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToast } = useUIStore();
  
  const [quotation, setQuotation] = useState<Quotation | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [showStatusMenu, setShowStatusMenu] = useState(false);

  useEffect(() => {
    if (id) {
      fetchQuotation(id);
    }
  }, [id]);

  const fetchQuotation = async (quotationId: string) => {
    try {
      setLoading(true);
      const data = await quotationService.getQuotation(quotationId);
      setQuotation(data);
    } catch (error) {
      console.error('Failed to fetch quotation:', error);
      addToast({
        title: 'Error',
        description: 'Failed to load quotation details',
        type: 'error'
      });
      navigate('/quotations');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!quotation) return;
    
    try {
      setUpdatingStatus(true);
      await quotationService.updateQuotationStatus(quotation.id, newStatus);
      
      // Update local state
      setQuotation(prev => prev ? { ...prev, status: newStatus } : null);
      
      addToast({
        title: 'Status Updated',
        description: `Quotation status changed to ${newStatus.toLowerCase()}`,
        type: 'success'
      });
      
      setShowStatusMenu(false);
    } catch (error) {
      console.error('Failed to update status:', error);
      addToast({
        title: 'Error',
        description: 'Failed to update quotation status',
        type: 'error'
      });
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!quotation) return;
    
    try {
      setDownloading(true);
      await quotationService.downloadPDF(quotation.id, quotation.clientName);
      addToast({
        title: 'Success',
        description: 'PDF downloaded successfully',
        type: 'success'
      });
    } catch (error) {
      console.error('Failed to download PDF:', error);
      addToast({
        title: 'Error',
        description: 'Failed to download PDF',
        type: 'error'
      });
    } finally {
      setDownloading(false);
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    const symbol = currency === 'USD' ? '$' : '₹';
    return `${symbol}${amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getAvailableStatusTransitions = (currentStatus: string) => {
    switch (currentStatus) {
      case 'DRAFT':
        return ['SENT'];
      case 'SENT':
        return ['ACCEPTED', 'REJECTED'];
      case 'ACCEPTED':
      case 'REJECTED':
        return ['DRAFT']; // Allow going back to draft for modifications
      default:
        return [];
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="h-64 bg-gray-200 rounded"></div>
            </div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!quotation) {
    return (
      <div className="p-6">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Quotation Not Found</h2>
          <p className="text-gray-600 mb-4">The quotation you're looking for doesn't exist.</p>
          <Button onClick={() => navigate('/quotations')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Quotations
          </Button>
        </div>
      </div>
    );
  }

  const statusInfo = statusConfig[quotation.status as keyof typeof statusConfig] || statusConfig.DRAFT;
  const StatusIcon = statusInfo.icon;
  const availableTransitions = getAvailableStatusTransitions(quotation.status);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/quotations')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              Quotation Details
            </h1>
            <p className="text-sm text-gray-600">
              Created on {formatDate(quotation.createdAt)}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="flex items-center gap-2">
            <Badge className={statusInfo.className}>
              <StatusIcon className="w-3 h-3 mr-1" />
              {statusInfo.label}
            </Badge>
            
            {/* Status Change Menu - Inline */}
            {availableTransitions.length > 0 && (
              <div className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowStatusMenu(!showStatusMenu)}
                  disabled={updatingStatus}
                  className="h-8 w-8 p-0 hover:bg-gray-100"
                >
                  <MoreVertical className="w-4 h-4" />
                </Button>
                
                {showStatusMenu && (
                  <div className="absolute top-full left-0 mt-1 w-48 bg-white border border-gray-200 rounded-md shadow-lg z-20">
                    <div className="py-1">
                      <div className="px-3 py-2 text-sm font-medium text-gray-700 border-b">
                        Change Status
                      </div>
                      {availableTransitions.map((status) => {
                        const statusOption = statusConfig[status as keyof typeof statusConfig];
                        const StatusOptionIcon = statusOption.icon;
                        return (
                          <button
                            key={status}
                            onClick={() => handleStatusChange(status)}
                            disabled={updatingStatus}
                            className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center transition-colors"
                          >
                            <StatusOptionIcon className="w-4 h-4 mr-2" />
                            Mark as {statusOption.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          
          <Button
            variant="outline"
            onClick={() => navigate(`/quotations/${quotation.id}/edit`)}
          >
            <Edit className="w-4 h-4 mr-2" />
            Edit
          </Button>
          <Button
            onClick={handleDownloadPDF}
            disabled={downloading}
          >
            <Download className="w-4 h-4 mr-2" />
            {downloading ? 'Downloading...' : 'Download PDF'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quote Items */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Package className="w-5 h-5 mr-2" />
                Quote Items ({quotation.items.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {quotation.items.map((item, index) => (
                  <div key={item.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-medium text-gray-900">{item.partName}</h3>
                      <Badge variant="outline">
                        MOQ: {item.moq} units
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-1">Pricing Tiers</p>
                        <div className="space-y-1">
                          {item.pricingTiers.map((tier, tierIndex) => (
                            <div key={tierIndex} className="text-sm">
                              <span className="text-gray-600">{tier.quantity} units:</span>
                              <span className="ml-2 font-medium">
                                {formatCurrency(tier.unitPrice, quotation.currency)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-1">Best Price</p>
                        <p className="text-lg font-semibold text-blue-600">
                          {formatCurrency(
                            Math.min(...item.pricingTiers.map(t => t.unitPrice)),
                            quotation.currency
                          )}
                          <span className="text-sm text-gray-500 ml-1">per unit</span>
                        </p>
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-1">MOQ Value</p>
                        <p className="text-lg font-semibold text-green-600">
                          {formatCurrency(
                            item.moq * (item.pricingTiers.find(t => t.quantity <= item.moq)?.unitPrice || item.pricingTiers[0]?.unitPrice || 0),
                            quotation.currency
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Client Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <User className="w-5 h-5 mr-2" />
                Client Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-700">Client Name</p>
                <p className="text-lg font-semibold text-gray-900">{quotation.clientName}</p>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-700">Currency</p>
                <p className="text-gray-900">{quotation.currency}</p>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-700">Quote Valid Until</p>
                <p className="text-gray-900 flex items-center">
                  <Calendar className="w-4 h-4 mr-1 text-gray-500" />
                  {formatDate(quotation.quoteValidity)}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Quote Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <DollarSign className="w-5 h-5 mr-2" />
                Quote Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm text-gray-600">Total Items</span>
                <span className="font-medium">{quotation.items.length}</span>
              </div>
              
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm text-gray-600">Version</span>
                <span className="font-medium">v{quotation.version}</span>
              </div>
              
              <div className="flex justify-between items-center py-3 bg-blue-50 px-3 rounded-lg">
                <span className="font-medium text-blue-900">Estimated Total Value</span>
                <span className="text-xl font-bold text-blue-900">
                  {formatCurrency(quotation.totalValue, quotation.currency)}
                </span>
              </div>
              
              <p className="text-xs text-gray-500 italic">
                *Based on minimum quantities. Final pricing may vary based on actual order quantities.
              </p>
            </CardContent>
          </Card>

          {/* Quote Metadata */}
          <Card>
            <CardHeader>
              <CardTitle>Quote Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Quote ID</span>
                <span className="font-mono text-xs">{quotation.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Created</span>
                <span>{formatDate(quotation.createdAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Last Updated</span>
                <span>{formatDate(quotation.updatedAt)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Click outside to close status menu */}
      {showStatusMenu && (
        <div 
          className="fixed inset-0 z-0" 
          onClick={() => setShowStatusMenu(false)}
        />
      )}
    </div>
  );
};

export default QuotationDetail;