import React, { useState } from 'react';
import { Info, Plus, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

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

interface PartFormProps {
  item: QuotationItem;
  itemIndex: number;
  updateItem: (index: number, updates: Partial<QuotationItem>) => void;
  removeItem: (index: number) => void;
  addPricingTier: (itemIndex: number) => void;
  removePricingTier: (itemIndex: number, tierIndex: number) => void;
  updatePricingTier: (itemIndex: number, tierIndex: number, updates: Partial<PricingTier>) => void;
  formatCurrency: (currency: string) => string;
  currency: 'INR' | 'USD';
}

const PartForm: React.FC<PartFormProps> = ({
  item,
  itemIndex,
  updateItem,
  removeItem,
  addPricingTier,
  removePricingTier,
  updatePricingTier,
  formatCurrency,
  currency
}) => {
  return (
    <div className="border rounded-lg p-4 bg-gray-50">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-medium text-gray-900">Item {itemIndex + 1}</h3>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => removeItem(itemIndex)}
          className="text-red-600 hover:text-red-700"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        {/* Part Name */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Label>Part Name *</Label>
            <Tooltip content="Enter the name or model number of the part you're quoting for. This helps identify the specific component in manufacturing.">
              <Info className="w-4 h-4 text-gray-400 cursor-help" />
            </Tooltip>
          </div>
          <Input
            value={item.partName}
            onChange={(e) => updateItem(itemIndex, { partName: e.target.value })}
            placeholder="e.g., Bracket Assembly, Gear Component, etc."
            required
          />
        </div>
        
        {/* MOQ */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Label>Minimum Order Quantity (MOQ) *</Label>
            <Tooltip content="The smallest quantity a client must order. This is typically based on your manufacturing setup costs and efficiency.">
              <Info className="w-4 h-4 text-gray-400 cursor-help" />
            </Tooltip>
          </div>
          <Input
            type="number"
            min="1"
            value={item.moq}
            onChange={(e) => updateItem(itemIndex, { moq: parseInt(e.target.value) || '' })}
            placeholder="Enter minimum quantity"
            required
          />
        </div>
      </div>
      
      {/* Pricing Tiers */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Label className="text-sm font-medium">Pricing Tiers</Label>
            <Tooltip content="Set different unit prices for different quantities. Higher quantities typically have lower per-unit costs due to economies of scale.">
              <Info className="w-4 h-4 text-gray-400 cursor-help" />
            </Tooltip>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => addPricingTier(itemIndex)}
          >
            <Plus className="w-3 h-3 mr-1" />
            Add Tier
          </Button>
        </div>
        
        {/* Pricing Tiers List */}
        <div className="space-y-2">
          {item.pricingTiers.length === 0 ? (
            <div className="text-center py-6 border-2 border-dashed border-gray-300 rounded-lg bg-white">
              <p className="text-gray-500 text-sm">No pricing tiers added</p>
              <p className="text-gray-400 text-xs mb-2">Click "Add Tier" to set pricing for different quantities</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => addPricingTier(itemIndex)}
              >
                <Plus className="w-3 h-3 mr-1" />
                Add Pricing Tier
              </Button>
            </div>
          ) : (
            item.pricingTiers.map((tier, tierIndex) => (
              <div key={tierIndex} className="flex items-center space-x-2 p-3 bg-white rounded-lg border">
                <div className="flex-1">
                  <Input
                    type="number"
                    min="1"
                    value={tier.quantity}
                    onChange={(e) => updatePricingTier(itemIndex, tierIndex, { 
                      quantity: parseInt(e.target.value) || '' 
                    })}
                    placeholder="Quantity"
                    required
                  />
                </div>
                <span className="text-gray-500 text-sm">units @</span>
                <div className="flex-1 relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                    {formatCurrency(currency)}
                  </span>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={tier.unitPrice}
                    onChange={(e) => updatePricingTier(itemIndex, tierIndex, { 
                      unitPrice: parseFloat(e.target.value) || '' 
                    })}
                    placeholder="0.00"
                    className="pl-8"
                    required
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => removePricingTier(itemIndex, tierIndex)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            ))
          )}
        </div>
        
        {/* Pricing Guidelines */}
        {item.pricingTiers.length > 0 && (
          <div className="text-xs text-gray-600 bg-blue-50 p-3 rounded border-l-4 border-blue-400">
            💡 <strong>Tip:</strong> Generally, higher quantities should have lower per-unit prices. 
            Example: 100 units @ ₹50, 500 units @ ₹45, 1000 units @ ₹40
          </div>
        )}
      </div>
    </div>
  );
};

export default PartForm;