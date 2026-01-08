import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Search, Download, Edit, Trash2, Eye, Filter } from 'lucide-react';
import { useQuotationStore } from '@/store/quotationStore';
import { useUIStore } from '@/store/uiStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate, getStatusColor } from '@/lib/utils';
import { useDebounce } from '@/hooks/useDebounce';

export default function QuotationList() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  
  const {
    quotations,
    pagination,
    isLoading,
    error,
    filters,
    setFilters,
    fetchQuotations,
    downloadPDF,
    clearError,
  } = useQuotationStore();
  
  const { addToast, openDeleteDialog } = useUIStore();

  useEffect(() => {
    console.log('��� QuotationList: Initial load, fetching quotations...');
    fetchQuotations();
  }, []);

  useEffect(() => {
    if (debouncedSearchTerm !== filters.search) {
      console.log('��� QuotationList: Search term changed:', debouncedSearchTerm);
      setFilters({ search: debouncedSearchTerm, page: 1 });
    }
  }, [debouncedSearchTerm, filters.search, setFilters]);

  useEffect(() => {
    if (error) {
      console.error('❌ QuotationList: Error occurred:', error);
      addToast({
        title: 'Error',
        description: error,
        type: 'error',
      });
      clearError();
    }
  }, [error, addToast, clearError]);

  const handleStatusFilter = (status: string) => {
    console.log('��� QuotationList: Status filter changed:', status);
    setFilters({ status: status === 'all' ? '' : status, page: 1 });
  };

  const handleCurrencyFilter = (currency: string) => {
    console.log('��� QuotationList: Currency filter changed:', currency);
    setFilters({ currency: currency === 'all' ? '' : currency, page: 1 });
  };

  const handlePageChange = (page: number) => {
    console.log('��� QuotationList: Page changed:', page);
    setFilters({ page });
  };

  const handleDownloadPDF = async (quotation: any) => {
    const id = quotation.id || quotation._id;
    if (!id) {
      addToast({
        title: 'Error',
        description: 'Invalid quotation ID',
        type: 'error',
      });
      return;
    }

    try {
      console.log('��� QuotationList: Downloading PDF for:', id, quotation.clientName);
      await downloadPDF(id, quotation.clientName);
      addToast({
        title: 'Success',
        description: `PDF for ${quotation.clientName} downloaded successfully`,
        type: 'success',
      });
    } catch (error) {
      console.error('❌ QuotationList: PDF download failed:', error);
      addToast({
        title: 'Error',
        description: 'Failed to download PDF',
        type: 'error',
      });
    }
  };

  const handleDeleteClick = (quotation: any) => {
    const id = quotation.id || quotation._id;
    if (!id) {
      addToast({
        title: 'Error',
        description: 'Invalid quotation ID',
        type: 'error',
      });
      return;
    }

    console.log('���️ QuotationList: Opening delete dialog for:', id, quotation.clientName);
    openDeleteDialog({
      id: id,
      name: `${quotation.clientName} - ${id}`,
    });
  };

  const getStatusVariant = (status: string) => {
    const variants: Record<string, any> = {
      DRAFT: 'warning',
      SENT: 'info',
      ACCEPTED: 'success',
      REJECTED: 'destructive',
      EXPIRED: 'secondary',
    };
    return variants[status] || 'secondary';
  };

  console.log('��� QuotationList: Render - quotations:', quotations.length, 'loading:', isLoading);

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Quotations</h1>
          <p className="text-muted-foreground">
            Manage your client quotations and track their status
          </p>
        </div>
        <Button asChild className="bg-primary hover:bg-primary/90">
          <Link to="/quotations/new">
            <Plus className="w-4 h-4 mr-2" />
            New Quotation
          </Link>
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search quotations by client name or part..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <select
                value={filters.status || 'all'}
                onChange={(e) => handleStatusFilter(e.target.value)}
                className="px-3 py-2 border border-input bg-background rounded-md text-sm"
              >
                <option value="all">All Status</option>
                <option value="DRAFT">Draft</option>
                <option value="SENT">Sent</option>
                <option value="ACCEPTED">Accepted</option>
                <option value="REJECTED">Rejected</option>
                <option value="EXPIRED">Expired</option>
              </select>

              <select
                value={filters.currency || 'all'}
                onChange={(e) => handleCurrencyFilter(e.target.value)}
                className="px-3 py-2 border border-input bg-background rounded-md text-sm"
              >
                <option value="all">All Currency</option>
                <option value="INR">INR</option>
                <option value="USD">USD</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quotations List */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-muted rounded mb-2"></div>
                <div className="h-3 bg-muted rounded mb-4 w-2/3"></div>
                <div className="space-y-2">
                  <div className="h-3 bg-muted rounded"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : quotations.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="text-muted-foreground mb-4">
              <Filter className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-semibold mb-2">No quotations found</h3>
              <p>Try adjusting your search criteria or create a new quotation.</p>
            </div>
            <Button asChild>
              <Link to="/quotations/new">
                <Plus className="w-4 h-4 mr-2" />
                Create New Quotation
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block">
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-4 font-medium">Client</th>
                      <th className="text-left p-4 font-medium">Items</th>
                      <th className="text-left p-4 font-medium">Currency</th>
                      <th className="text-left p-4 font-medium">Total Value</th>
                      <th className="text-left p-4 font-medium">Status</th>
                      <th className="text-left p-4 font-medium">Valid Until</th>
                      <th className="text-left p-4 font-medium">Created</th>
                      <th className="text-right p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quotations.map((quotation) => {
                      const quotationId = quotation.id || quotation._id;
                      return (
                        <tr 
                          key={quotationId} 
                          className="border-b hover:bg-muted/50 cursor-pointer"
                          onClick={() => navigate(`/quotations/${quotationId}`)}
                        >
                          <td className="p-4 font-medium">
                            {quotation.clientName}
                          </td>
                          <td className="p-4">
                            {quotation.items?.length || 0} item{quotation.items?.length !== 1 ? 's' : ''}
                          </td>
                          <td className="p-4">{quotation.currency}</td>
                          <td className="p-4">
                            {formatCurrency(quotation.totalValue || 0, quotation.currency)}
                          </td>
                          <td className="p-4">
                            <Badge variant={getStatusVariant(quotation.status || 'DRAFT')}>
                              {quotation.status || 'DRAFT'}
                            </Badge>
                          </td>
                          <td className="p-4">
                            {formatDate(quotation.quoteValidity)}
                          </td>
                          <td className="p-4">
                            {formatDate(quotation.createdAt || '')}
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => navigate(`/quotations/${quotationId}`)}
                                title="View Details"
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => navigate(`/quotations/${quotationId}/edit`)}
                                title="Edit Quotation"
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDownloadPDF(quotation)}
                                title="Download PDF"
                              >
                                <Download className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteClick(quotation)}
                                title="Delete Quotation"
                              >
                                <Trash2 className="w-4 h-4 text-destructive" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden grid gap-4">
            {quotations.map((quotation) => {
              const quotationId = quotation.id || quotation._id;
              return (
                <Card 
                  key={quotationId} 
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => navigate(`/quotations/${quotationId}`)}
                >
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-semibold text-lg">{quotation.clientName}</h3>
                        <p className="text-sm text-muted-foreground">
                          {quotation.items?.length || 0} item{quotation.items?.length !== 1 ? 's' : ''} • {quotation.currency}
                        </p>
                      </div>
                      <Badge variant={getStatusVariant(quotation.status || 'DRAFT')}>
                        {quotation.status || 'DRAFT'}
                      </Badge>
                    </div>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Total Value:</span>
                        <span className="font-medium">
                          {formatCurrency(quotation.totalValue || 0, quotation.currency)}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Valid Until:</span>
                        <span>{formatDate(quotation.quoteValidity)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Created:</span>
                        <span>{formatDate(quotation.createdAt || '')}</span>
                      </div>
                    </div>

                    <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => navigate(`/quotations/${quotationId}/edit`)}
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownloadPDF(quotation)}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteClick(quotation)}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <p className="text-sm text-muted-foreground">
                Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
                {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                {pagination.total} results
              </p>
              
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                >
                  Previous
                </Button>
                
                {[...Array(pagination.totalPages)].map((_, i) => {
                  const page = i + 1;
                  if (
                    page === 1 ||
                    page === pagination.totalPages ||
                    (page >= pagination.page - 1 && page <= pagination.page + 1)
                  ) {
                    return (
                      <Button
                        key={page}
                        variant={page === pagination.page ? "default" : "outline"}
                        size="sm"
                        onClick={() => handlePageChange(page)}
                      >
                        {page}
                      </Button>
                    );
                  } else if (
                    page === pagination.page - 2 ||
                    page === pagination.page + 2
                  ) {
                    return <span key={page} className="px-2">...</span>;
                  }
                  return null;
                })}
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Debug Info (remove in production) */}
      {process.env.NODE_ENV === 'development' && (
        <Card className="bg-gray-50">
          <CardContent className="p-4">
            <p className="text-xs text-gray-600">
              Page {pagination.page} of {pagination.totalPages} | Total: {pagination.total}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
