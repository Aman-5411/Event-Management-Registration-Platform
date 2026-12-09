'use client';

import { Plus, Trash2, Ticket } from 'lucide-react';

interface TicketsStepProps {
  formData: any;
  updateFormData: (data: any) => void;
}

export default function TicketsStep({ formData, updateFormData }: TicketsStepProps) {
  const addTicketCategory = () => {
    updateFormData({
      ticketCategories: [
        ...formData.ticketCategories,
        { name: '', description: '', quantity: 0 },
      ],
    });
  };
  
  const removeTicketCategory = (index: number) => {
    if (formData.ticketCategories.length === 1) {
      alert('You must have at least one ticket category');
      return;
    }
    updateFormData({
      ticketCategories: formData.ticketCategories.filter(
        (_: any, i: number) => i !== index
      ),
    });
  };
  
  const updateTicketCategory = (index: number, field: string, value: any) => {
    const updated = [...formData.ticketCategories];
    updated[index] = {
      ...updated[index],
      [field]: field === 'quantity' ? parseInt(value) || 0 : value,
    };
    updateFormData({ ticketCategories: updated });
  };
  
  const totalCapacity = formData.ticketCategories.reduce(
    (sum: number, cat: any) => sum + (cat.quantity || 0),
    0
  );
  
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-heading font-bold text-gray-900 mb-2">
          Ticket Categories & Capacity
        </h2>
        <p className="text-gray-600">
          Define ticket types and their availability
        </p>
      </div>
      
      {/* Capacity Summary */}
      <div className="bg-alabaster border border-gray-300 rounded-lg p-4">
        <div className="flex items-center gap-3">
          <Ticket className="h-5 w-5 text-forest-emerald" />
          <div>
            <p className="text-sm font-medium text-gray-900">
              Total Ticket Capacity: {totalCapacity} / {formData.maxCapacity}
            </p>
            <p className="text-xs text-gray-700 mt-1">
              {totalCapacity > formData.maxCapacity && (
                <span className="text-terracotta font-medium">
                  Warning: Total ticket capacity exceeds max event capacity!
                </span>
              )}
              {totalCapacity < formData.maxCapacity && (
                <span>
                  {formData.maxCapacity - totalCapacity} seats remaining
                </span>
              )}
              {totalCapacity === formData.maxCapacity && (
                <span className="text-forest-emerald font-medium">
                  Perfect! All seats allocated.
                </span>
              )}
            </p>
          </div>
        </div>
      </div>
      
      {/* Ticket Categories */}
      <div className="space-y-4">
        {formData.ticketCategories.map((category: any, index: number) => (
          <div
            key={index}
            className="p-6 border-2 border-gray-200 rounded-lg space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-heading font-semibold text-gray-900">
                Ticket Category #{index + 1}
              </h3>
              {formData.ticketCategories.length > 1 && (
                <button
                  onClick={() => removeTicketCategory(index)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category Name *
                </label>
                <input
                  type="text"
                  value={category.name}
                  onChange={(e) =>
                    updateTicketCategory(index, 'name', e.target.value)
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                  placeholder="e.g., General, VIP, Student"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quantity *
                </label>
                <input
                  type="number"
                  value={category.quantity}
                  onChange={(e) =>
                    updateTicketCategory(index, 'quantity', e.target.value)
                  }
                  min="1"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                  placeholder="Number of seats"
                  required
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={category.description}
                onChange={(e) =>
                  updateTicketCategory(index, 'description', e.target.value)
                }
                rows={2}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald resize-none"
                placeholder="Describe what's included with this ticket..."
              />
            </div>
          </div>
        ))}
      </div>
      
      {/* Add Category Button */}
      <button
        onClick={addTicketCategory}
        className="inline-flex items-center gap-2 px-6 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 hover:border-forest-emerald transition-colors font-medium w-full justify-center"
      >
        <Plus size={20} />
        Add Another Ticket Category
      </button>
    </div>
  );
}
