import React, { useEffect, useCallback, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FileText, 
  Plus, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Send,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useQuotationStore } from '@/store/quotationStore';
import { quotationService } from '@/services/quotationService';
import { useUIStore } from '@/store/uiStore';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function Dashboard() {
  const navigate = useNavigate();
  const { quotations, fetchQuotations, isLoading } = useQuotationStore();
  const { addToast } = useUIStore();
  
  // Currency converter state
  const [totalValueCurrency, setTotalValueCurrency] = useState<'INR' | 'USD'>('INR');
  const [convertedTotalValue, setConvertedTotalValue] = useState<number>(0);
  const [isConverting, setIsConverting] = useState(false);

  // Memoize the fetch function to prevent infinite re-renders
  const memoizedFetchQuotations = useCallback(() => {
    console.log('🔄 Dashboard: Calling fetchQuotations...');
    fetchQuotations();
  }, [fetchQuotations]);

  useEffect(() => {
    console.log('🔄 Dashboard: useEffect triggered');
    memoizedFetchQuotations();
  }, [memoizedFetchQuotations]);

  const stats = {
    total: quotations.length,
    draft: quotations.filter(q => (q.status || 'DRAFT') === 'DRAFT').length,
    sent: quotations.filter(q => q.status === 'SENT').length,
    accepted: quotations.filter(q => q.status === 'ACCEPTED').length,
    rejected: quotations.filter(q => q.status === 'REJECTED').length,
    totalValue: quotations.reduce((sum, q) => sum + (q.totalValue || 0), 0),
  };

  const recentQuotations = quotations.slice(0, 5);

  // Calculate converted total value
  useEffect(() => {
    const calculateTotalValue = async () => {
      if (totalValueCurrency === 'INR') {
        setConvertedTotalValue(stats.totalValue);
        return;
      }

      try {
        setIsConverting(true);
        const exchangeData = await quotationService.getExchangeRate('INR', 'USD');
        const convertedValue = stats.totalValue * exchangeData.rate;
        setConvertedTotalValue(Math.round(convertedValue * 100) / 100);
      } catch (error) {
        console.error('Failed to convert currency:', error);
        addToast({
          title: 'Conversion Error',
          description: 'Failed to get exchange rate',
          type: 'error'
        });
        // Fallback to INR
        setTotalValueCurrency('INR');
        setConvertedTotalValue(stats.totalValue);
      } finally {
        setIsConverting(false);
      }
    };

    calculateTotalValue();
  }, [stats.totalValue, totalValueCurrency, addToast]);

  const handleCurrencyToggle = async () => {
    const newCurrency = totalValueCurrency === 'INR' ? 'USD' : 'INR';
    setTotalValueCurrency(newCurrency);
  };

  const handleCardClick = (filter: string) => {
    // Store filter in localStorage so QuotationList can read it
    if (filter !== 'all') {
      localStorage.setItem('quotationFilter', filter.toUpperCase());
    } else {
      localStorage.removeItem('quotationFilter');
    }
    
    // Navigate to quotations page
    navigate('/quotations');
    
    // Show toast to indicate filtering
    if (filter !== 'all') {
      addToast({
        title: 'Filter Applied',
        description: `Showing ${filter.toLowerCase()} quotations`,
        type: 'info',
        duration: 2000
      });
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'ACCEPTED': return 'success';
      case 'SENT': return 'default';
      case 'REJECTED': return 'destructive';
      case 'DRAFT':
      default: return 'secondary';
    }
  };

  console.log('🔄 Dashboard: Render - quotations:', quotations.length, 'loading:', isLoading);

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here's an overview of your quotations.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild className="bg-primary hover:bg-primary/90">
            <Link to="/quotations/new">
              <Plus className="w-4 h-4 mr-2" />
              New Quotation
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {/* Total Quotations Card */}
        <Card 
          className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105 border-2 hover:border-blue-300"
          onClick={() => handleCardClick('all')}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Quotations</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="h-8 w-8 text-blue-600" />
                <ExternalLink className="h-4 w-4 text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Draft Card */}
        <Card 
          className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105 border-2 hover:border-yellow-300"
          onClick={() => handleCardClick('draft')}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Draft</p>
                <p className="text-2xl font-bold">{stats.draft}</p>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-8 w-8 text-yellow-600" />
                <ExternalLink className="h-4 w-4 text-yellow-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sent Card */}
        <Card 
          className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105 border-2 hover:border-blue-300"
          onClick={() => handleCardClick('sent')}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Sent</p>
                <p className="text-2xl font-bold">{stats.sent}</p>
              </div>
              <div className="flex items-center gap-2">
                <Send className="h-8 w-8 text-blue-600" />
                <ExternalLink className="h-4 w-4 text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Accepted Card */}
        <Card 
          className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105 border-2 hover:border-green-300"
          onClick={() => handleCardClick('accepted')}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Accepted</p>
                <p className="text-2xl font-bold">{stats.accepted}</p>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-8 w-8 text-green-600" />
                <ExternalLink className="h-4 w-4 text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Total Value Card with Currency Converter */}
        <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-indigo-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-sm font-medium text-muted-foreground">Total Value</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCurrencyToggle}
                    disabled={isConverting}
                    className="h-6 px-2 text-xs border border-purple-200 hover:bg-purple-100"
                  >
                    {isConverting ? (
                      <RefreshCw className="h-3 w-3 animate-spin" />
                    ) : (
                      `Switch to ${totalValueCurrency === 'INR' ? 'USD' : 'INR'}`
                    )}
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-2xl font-bold">
                    {totalValueCurrency === 'INR' ? '₹' : '$'}
                    {convertedTotalValue.toLocaleString(
                      'en-IN', 
                      { 
                        minimumFractionDigits: totalValueCurrency === 'USD' ? 2 : 0,
                        maximumFractionDigits: totalValueCurrency === 'USD' ? 2 : 0
                      }
                    )}
                  </p>
                  {isConverting && (
                    <RefreshCw className="h-4 w-4 animate-spin text-purple-500" />
                  )}
                </div>
                <p className="text-xs text-purple-600 font-medium">
                  {totalValueCurrency} • Click to convert
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Quotations */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Recent Quotations</CardTitle>
            <Button variant="outline" asChild>
              <Link to="/quotations">View All</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-4 bg-muted rounded mb-2"></div>
                  <div className="h-3 bg-muted rounded w-2/3"></div>
                </div>
              ))}
            </div>
          ) : recentQuotations.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="mb-4">No quotations yet</p>
              <Button asChild>
                <Link to="/quotations/new">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Quotation
                </Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {recentQuotations.map((quotation) => {
                const quotationId = quotation.id || quotation._id;
                return (
                  <div
                    key={quotationId}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                    onClick={() => navigate(`/quotations/${quotationId}`)}
                  >
                    <div className="flex items-center space-x-4">
                      <div>
                        <h3 className="font-semibold">{quotation.clientName}</h3>
                        <p className="text-sm text-muted-foreground">
                          {quotation.items?.length || 0} items • {formatDate(quotation.createdAt || '')}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="font-semibold">
                          {formatCurrency(quotation.totalValue || 0, quotation.currency)}
                        </p>
                        <Badge variant={getStatusBadgeVariant(quotation.status || 'DRAFT')}>
                          {quotation.status || 'DRAFT'}
                        </Badge>
                      </div>
                      <ExternalLink className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
