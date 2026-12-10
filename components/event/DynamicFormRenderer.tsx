'use client';

import { useState } from 'react';
import { FormSchema, FormField } from '@/lib/builder-types';
import { Upload } from 'lucide-react';

interface DynamicFormRendererProps {
  fields: FormField[];
  eventId?: string;
  previewMode?: boolean;
  onSubmit?: (data: Record<string, any>) => void;
  initialData?: Record<string, any>;
}

export default function DynamicFormRenderer({
  fields,
  eventId,
  previewMode = false,
  onSubmit,
  initialData = {},
}: DynamicFormRendererProps) {
  const [formData, setFormData] = useState<Record<string, any>>(initialData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const sortedFields = [...fields].sort((a, b) => a.order - b.order);
  
  const validateField = (field: FormField, value: any): string | null => {
    const validation = field.validation;
    
    if (validation?.required && !value) {
      return validation.errorMessage || `${field.label} is required`;
    }
    
    if (field.type === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        return 'Please enter a valid email address';
      }
    }
    
    if (field.type === 'phone' && value) {
      const phoneRegex = /^[\d\s\(\)\-\+]+$/;
      if (!phoneRegex.test(value) || value.replace(/\D/g, '').length < 10) {
        return 'Please enter a valid phone number';
      }
    }
    
    if (validation?.minLength && value && value.length < validation.minLength) {
      return `Minimum ${validation.minLength} characters required`;
    }
    
    if (validation?.maxLength && value && value.length > validation.maxLength) {
      return `Maximum ${validation.maxLength} characters allowed`;
    }
    
    if (field.type === 'number' && value) {
      const numValue = Number(value);
      if (validation?.min !== undefined && numValue < validation.min) {
        return `Minimum value is ${validation.min}`;
      }
      if (validation?.max !== undefined && numValue > validation.max) {
        return `Maximum value is ${validation.max}`;
      }
    }
    
    return null;
  };
  
  const handleChange = (fieldId: string, value: any) => {
    setFormData((prev) => ({ ...prev, [fieldId]: value }));
    
    // Clear error for this field
    if (errors[fieldId]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[fieldId];
        return newErrors;
      });
    }
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (previewMode) {
      // In preview mode, just show a message without alert
      console.log('Preview mode - form submission disabled');
      return;
    }
    
    // Validate all fields
    const newErrors: Record<string, string> = {};
    sortedFields.forEach((field) => {
      const error = validateField(field, formData[field.id]);
      if (error) {
        newErrors[field.id] = error;
      }
    });
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    // Submit form
    if (onSubmit) {
      onSubmit(formData);
    }
  };
  
  const renderField = (field: FormField) => {
    const value = formData[field.id] || '';
    const error = errors[field.id];
    const inputClasses = `w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
      error
        ? 'border-red-300 focus:ring-red-500'
        : 'border-gray-300 focus:ring-forest-emerald'
    }`;
    
    switch (field.type) {
      case 'short_text':
        return (
          <input
            type="text"
            value={value}
            onChange={(e) => handleChange(field.id, e.target.value)}
            placeholder={field.placeholder}
            className={inputClasses}
            disabled={previewMode}
          />
        );
      
      case 'long_text':
        return (
          <textarea
            value={value}
            onChange={(e) => handleChange(field.id, e.target.value)}
            placeholder={field.placeholder}
            rows={4}
            className={`${inputClasses} resize-none`}
            disabled={previewMode}
          />
        );
      
      case 'email':
        return (
          <input
            type="email"
            value={value}
            onChange={(e) => handleChange(field.id, e.target.value)}
            placeholder={field.placeholder || 'you@example.com'}
            className={inputClasses}
            disabled={previewMode}
          />
        );
      
      case 'phone':
        return (
          <input
            type="tel"
            value={value}
            onChange={(e) => handleChange(field.id, e.target.value)}
            placeholder={field.placeholder || '+1 (555) 000-0000'}
            className={inputClasses}
            disabled={previewMode}
          />
        );
      
      case 'number':
        return (
          <input
            type="number"
            value={value}
            onChange={(e) => handleChange(field.id, e.target.value)}
            placeholder={field.placeholder}
            min={field.validation?.min}
            max={field.validation?.max}
            className={inputClasses}
            disabled={previewMode}
          />
        );
      
      case 'date':
        return (
          <input
            type="date"
            value={value}
            onChange={(e) => handleChange(field.id, e.target.value)}
            className={inputClasses}
            disabled={previewMode}
          />
        );
      
      case 'dropdown':
        return (
          <select
            value={value}
            onChange={(e) => handleChange(field.id, e.target.value)}
            className={inputClasses}
            disabled={previewMode}
          >
            <option value="">Select an option</option>
            {field.options?.map((option, index) => (
              <option key={index} value={option}>
                {option}
              </option>
            ))}
          </select>
        );
      
      case 'radio':
        return (
          <div className="space-y-2">
            {field.options?.map((option, index) => (
              <label key={index} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name={field.id}
                  value={option}
                  checked={value === option}
                  onChange={(e) => handleChange(field.id, e.target.value)}
                  className="h-4 w-4 text-forest-emerald focus:ring-forest-emerald"
                  disabled={previewMode}
                />
                <span className="text-gray-700">{option}</span>
              </label>
            ))}
          </div>
        );
      
      case 'checkbox':
        return (
          <div className="space-y-2">
            {field.options?.map((option, index) => {
              const checkedValues = Array.isArray(value) ? value : [];
              return (
                <label key={index} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    value={option}
                    checked={checkedValues.includes(option)}
                    onChange={(e) => {
                      const newValues = e.target.checked
                        ? [...checkedValues, option]
                        : checkedValues.filter((v: string) => v !== option);
                      handleChange(field.id, newValues);
                    }}
                    className="h-4 w-4 text-forest-emerald focus:ring-forest-emerald rounded"
                    disabled={previewMode}
                  />
                  <span className="text-gray-700">{option}</span>
                </label>
              );
            })}
          </div>
        );
      
      case 'file':
        return (
          <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <Upload className="h-8 w-8 text-gray-400 mb-2" />
              <p className="text-sm text-gray-500">Click to upload file</p>
              <p className="text-xs text-gray-400">PDF, DOC, PNG, JPG up to 5MB</p>
            </div>
            <input
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  handleChange(field.id, file.name);
                }
              }}
              disabled={previewMode}
            />
          </label>
        );
      
      default:
        return null;
    }
  };
  
  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {sortedFields.map((field) => (
        <div key={field.id}>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {field.label}
            {field.required && <span className="text-red-500 ml-1">*</span>}
          </label>
          {renderField(field)}
          {field.helperText && (
            <p className="mt-1 text-sm text-gray-500">{field.helperText}</p>
          )}
          {errors[field.id] && (
            <p className="mt-1 text-sm text-red-600">{errors[field.id]}</p>
          )}
        </div>
      ))}
      
      {!previewMode && (
        <button
          type="submit"
          className="w-full py-3 bg-forest-emerald text-white rounded-lg hover:bg-forest-emerald-hover transition-colors font-medium"
        >
          Register Now
        </button>
      )}
    </form>
  );
}
