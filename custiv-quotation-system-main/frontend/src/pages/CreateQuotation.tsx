import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Save, 
  Plus, 
  Package,
  User,
  Loader2,
  Info
} from 'lucide-react';
import { quotationService } from '@/services/quotationService';
import { useUIStore } from '@/store/uiStore';
import { CreateQuotationRequest } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  partName: string;
  moq: number | '';
  pricingTiers: PricingTier[];
}

interface CreateQuotationForm {
  clientName: string;
  currency: 'INR' | 'USD';
  quoteValidity: string;
  items: QuotationItem[];
}

const CreateQuotation: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useUIStore();
  
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<CreateQuotationForm>({
    clientName: '',
    currency: 'INR',
    quoteValidity: '',
    items: []
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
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

      const createData: CreateQuotationRequest = {
        clientName: formData.clientName.trim(),
        currency: formData.currency,
        quoteValidity: formData.quoteValidity,
        items: formData.items.map(item => ({
          partName: item.partName,
          moq: Number(item.moq),
          pricingTiers: item.pricingTiers.map(tier => ({
            quantity: Number(tier.quantity),
            unitPrice: Number(tier.unitPrice)
          })).sort((a, b) => a.quantity - b.quantity)
        }))
      };

      const result = await quotationService.createQuotation(createData);
      
      addToast({
        title: 'Success',
        description: 'Quotation created successfully',
        type: 'success'
      });
      
      navigate(`/quotations/${result.id}`);
    } catch (error) {
      console.error('Failed to create quotation:', error);
      addToast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create quotation',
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

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => navigate('/quotations')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Quotations
          </Button>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Create New Quotation</h1>
            <p className="text-sm text-gray-600">Fill in the details to create a quotation for your client</p>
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
                placeholder="Enter client or company name"
                required
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="currency">Currency *</Label>
                <Tooltip content="Choose the currency for pricing. All costs and calculations will be shown in this currency.">
                  <Info className="w-4 h-4 text-gray-400 cursor-help" />
                </Tooltip>
              </div>
              <select
                id="currency"
                value={formData.currency}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  currency: e.target.value as 'INR' | 'USD' 
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
              </select>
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
                min={new Date().toISOString().split('T')[0]}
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
            onClick={() => navigate('/quotations')}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={saving || formData.items.length === 0}
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Create Quotation
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateQuotation;