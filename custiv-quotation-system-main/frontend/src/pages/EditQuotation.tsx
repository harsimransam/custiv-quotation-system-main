import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Save, 
  Plus, 
  Package,
  User,
  Loader2,
  RefreshCw,
  Info
} from 'lucide-react';
import { quotationService } from '@/services/quotationService';
import { useUIStore } from '@/store/uiStore';
import { Quotation, UpdateQuotationRequest } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import PartForm from '@/components/forms/PartForm';

// Tooltip Component
const Tooltip = ({ children, content }: { children: React.ReactNode; content: string }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className="relative inline-block">
      <div
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        {children}
      </div>
      {showTooltip && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 text-sm text-white bg-gray-900 rounded-lg shadow-lg z-10 whitespace-nowrap max-w-xs">
          {content}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
        </div>
      )}
    </div>
  );
};

interface PricingTier {
  quantity: number | '';
  unitPrice: number | '';
}

interface QuotationItem {
  id?: string;
  partName: string;
  moq: number | '';
  pricingTiers: PricingTier[];
}

interface EditQuotationForm {
  clientName: string;
  currency: 'INR' | 'USD';
  quoteValidity: string;
  status: string;
  items: QuotationItem[];
}

const EditQuotation: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToast } = useUIStore();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [convertingCurrency, setConvertingCurrency] = useState(false);
  const [formData, setFormData] = useState<EditQuotationForm>({
    clientName: '',
    currency: 'INR',
    quoteValidity: '',
    status: 'DRAFT',
    items: []
  });

  useEffect(() => {
    if (id) {
      fetchQuotation(id);
    }
  }, [id]);

  const fetchQuotation = async (quotationId: string) => {
    try {
      setLoading(true);
      const quotation = await quotationService.getQuotation(quotationId);
      
      // Convert quotation to form format
      setFormData({
        clientName: quotation.clientName,
        currency: quotation.currency as 'INR' | 'USD',
        quoteValidity: quotation.quoteValidity.split('T')[0], // Convert to YYYY-MM-DD format
        status: quotation.status,
        items: quotation.items.map(item => ({
          id: item.id,
          partName: item.partName,
          moq: item.moq,
          pricingTiers: item.pricingTiers.map(tier => ({
            quantity: tier.quantity,
            unitPrice: tier.unitPrice
          }))
        }))
      });
    } catch (error) {
      console.error('Failed to fetch quotation:', error);
      addToast({
        title: 'Error',
        description: 'Failed to load quotation for editing',
        type: 'error'
      });
      navigate('/quotations');
    } finally {
      setLoading(false);
    }
  };

  // Currency conversion function
  const convertPrices = async (fromCurrency: 'INR' | 'USD', toCurrency: 'INR' | 'USD') => {
    if (fromCurrency === toCurrency) return;

    try {
      setConvertingCurrency(true);
      
      // Get exchange rate from your API
      const exchangeData = await quotationService.getExchangeRate(fromCurrency, toCurrency);
      const rate = exchangeData.rate;
      
      console.log(`Converting from ${fromCurrency} to ${toCurrency} at rate: ${rate}`);
      
      // Convert all pricing tiers in all items
      setFormData(prev => ({
        ...prev,
        currency: toCurrency,
        items: prev.items.map(item => ({
          ...item,
          pricingTiers: item.pricingTiers.map(tier => ({
            ...tier,
            unitPrice: tier.unitPrice ? Math.round((Number(tier.unitPrice) * rate) * 100) / 100 : ''
          }))
        }))
      }));

      addToast({
        title: 'Currency Converted',
        description: `Prices converted from ${fromCurrency} to ${toCurrency} at rate ${rate.toFixed(4)}`,
        type: 'success',
        duration: 4000
      });

    } catch (error) {
      console.error('Failed to convert currency:', error);
      addToast({
        title: 'Conversion Error',
        description: 'Failed to get exchange rate. Please try again.',
        type: 'error'
      });
      
      // Revert currency selection if conversion fails
      setFormData(prev => ({ ...prev, currency: fromCurrency }));
    } finally {
      setConvertingCurrency(false);
    }
  };

  // Handle currency change with conversion
  const handleCurrencyChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newCurrency = e.target.value as 'INR' | 'USD';
    const currentCurrency = formData.currency;
    
    if (currentCurrency === newCurrency) return;
    
    // Check if there are any items with prices
    const hasItemsWithPrices = formData.items.some(item => 
      item.pricingTiers.some(tier => tier.unitPrice && Number(tier.unitPrice) > 0)
    );

    if (!hasItemsWithPrices) {
      // No prices to convert, just change currency
      setFormData(prev => ({ ...prev, currency: newCurrency }));
      return;
    }

    // Convert prices
    await convertPrices(currentCurrency, newCurrency);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!id) return;

    try {
      setSaving(true);
      
      // Validate form
      if (!formData.clientName.trim()) {
        throw new Error('Client name is required');
      }
      
      if (formData.items.length === 0) {
        throw new Error('At least one item is required');
      }

      // Validate items
      for (const item of formData.items) {
        if (!item.partName.trim()) {
          throw new Error('All items must have a part name');
        }
        if (!item.moq || item.moq <= 0) {
          throw new Error('MOQ must be greater than 0');
        }
        if (item.pricingTiers.length === 0) {
          throw new Error('All items must have at least one pricing tier');
        }
        for (const tier of item.pricingTiers) {
          if (!tier.quantity || tier.quantity <= 0 || !tier.unitPrice || tier.unitPrice <= 0) {
            throw new Error('All pricing tiers must have positive values');
          }
        }
      }

      const updateData: UpdateQuotationRequest = {
        clientName: formData.clientName.trim(),
        currency: formData.currency,
        quoteValidity: formData.quoteValidity,
        items: formData.items.map(({ id, ...item }) => ({
          ...item,
          moq: Number(item.moq),
          pricingTiers: item.pricingTiers.map(tier => ({
            quantity: Number(tier.quantity),
            unitPrice: Number(tier.unitPrice)
          })).sort((a, b) => a.quantity - b.quantity)
        }))
      };

      await quotationService.updateQuotation(id, updateData);
      
      addToast({
        title: 'Success',
        description: 'Quotation updated successfully',
        type: 'success'
      });
      
      navigate(`/quotations/${id}`);
    } catch (error) {
      console.error('Failed to update quotation:', error);
      addToast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to update quotation',
        type: 'error'
      });
    } finally {
      setSaving(false);
    }
  };

  const addItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [
        ...prev.items,
        {
          partName: '',
          moq: '',
          pricingTiers: []
        }
      ]
    }));
  };

  const removeItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const updateItem = (index: number, updates: Partial<QuotationItem>) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map((item, i) => 
        i === index ? { ...item, ...updates } : item
      )
    }));
  };

  const addPricingTier = (itemIndex: number) => {
    const item = formData.items[itemIndex];
    const lastTier = item.pricingTiers[item.pricingTiers.length - 1];
    const newQuantity = lastTier && lastTier.quantity ? Number(lastTier.quantity) + 100 : '';
    
    updateItem(itemIndex, {
      pricingTiers: [
        ...item.pricingTiers,
        { quantity: newQuantity, unitPrice: '' }
      ]
    });
  };

  const removePricingTier = (itemIndex: number, tierIndex: number) => {
    const item = formData.items[itemIndex];
    updateItem(itemIndex, {
      pricingTiers: item.pricingTiers.filter((_, i) => i !== tierIndex)
    });
  };

  const updatePricingTier = (itemIndex: number, tierIndex: number, updates: Partial<PricingTier>) => {
    const item = formData.items[itemIndex];
    updateItem(itemIndex, {
      pricingTiers: item.pricingTiers.map((tier, i) => 
        i === tierIndex ? { ...tier, ...updates } : tier
      )
    });
  };

  const formatCurrency = (currency: string) => {
    return currency === 'USD' ? '$' : '₹';
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="space-y-4">
            <div className="h-32 bg-gray-200 rounded"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => navigate(`/quotations/${id}`)}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Details
          </Button>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Edit Quotation</h1>
            <p className="text-sm text-gray-600">Update quotation details and items</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="w-5 h-5 mr-2" />
              Basic Information
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="clientName">Client Name *</Label>
                <Tooltip content="Enter the full name of your client or their company. This will appear on the quotation document.">
                  <Info className="w-4 h-4 text-gray-400 cursor-help" />
                </Tooltip>
              </div>
              <Input
                id="clientName"
                value={formData.clientName}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  clientName: e.target.value 
                }))}
                placeholder="Enter client name"
                required
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="currency">Currency *</Label>
                <Tooltip content="Choose the currency for pricing. Changing this will convert all existing prices using current exchange rates.">
                  <Info className="w-4 h-4 text-gray-400 cursor-help" />
                </Tooltip>
              </div>
              <div className="relative">
                <select
                  id="currency"
                  value={formData.currency}
                  onChange={handleCurrencyChange}
                  disabled={convertingCurrency}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  required
                >
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                </select>
                {convertingCurrency && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <RefreshCw className="w-4 h-4 animate-spin text-blue-500" />
                  </div>
                )}
              </div>
              {convertingCurrency && (
                <p className="text-xs text-blue-600">Converting prices...</p>
              )}
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="quoteValidity">Quote Valid Until *</Label>
                <Tooltip content="Set the expiration date for this quotation. After this date, prices may change and need to be re-confirmed.">
                  <Info className="w-4 h-4 text-gray-400 cursor-help" />
                </Tooltip>
              </div>
              <Input
                id="quoteValidity"
                type="date"
                value={formData.quoteValidity}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  quoteValidity: e.target.value 
                }))}
                required
              />
            </div>
          </CardContent>
        </Card>

        {/* Quote Items */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center">
                <Package className="w-5 h-5 mr-2" />
                Quote Items ({formData.items.length})
              </CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addItem}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Item
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {formData.items.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
                <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No items added yet</h3>
                <p className="text-gray-600 mb-4">Add items to start building your quotation</p>
                <Button
                  type="button"
                  onClick={addItem}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First Item
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                {formData.items.map((item, itemIndex) => (
                  <PartForm
                    key={itemIndex}
                    item={item}
                    itemIndex={itemIndex}
                    updateItem={updateItem}
                    removeItem={removeItem}
                    addPricingTier={addPricingTier}
                    removePricingTier={removePricingTier}
                    updatePricingTier={updatePricingTier}
                    formatCurrency={formatCurrency}
                    currency={formData.currency}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex items-center justify-end space-x-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(`/quotations/${id}`)}
            disabled={saving || convertingCurrency}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={saving || convertingCurrency || formData.items.length === 0}
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default EditQuotation;