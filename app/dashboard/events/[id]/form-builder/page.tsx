'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { 
  Save, Loader2, Plus, Trash2, ChevronUp, ChevronDown, 
  Eye, Settings, GripVertical 
} from 'lucide-react';
import { 
  FormField, 
  DEFAULT_FORM_SCHEMA, 
  QUICK_ADD_FIELDS,
  FieldType,
} from '@/lib/builder-types';
import DynamicFormRenderer from '@/components/event/DynamicFormRenderer';
import EventWorkspaceNav from '@/components/events/EventWorkspaceNav';
import { normalizeFormSchema } from '@/lib/form-utils';

const FIELD_TYPES: { value: FieldType; label: string }[] = [
  { value: 'short_text', label: 'Short Text' },
  { value: 'long_text', label: 'Long Text' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'number', label: 'Number' },
  { value: 'dropdown', label: 'Dropdown' },
  { value: 'radio', label: 'Radio Buttons' },
  { value: 'checkbox', label: 'Checkbox' },
  { value: 'date', label: 'Date' },
  { value: 'file', label: 'File Upload' },
];

export default function FormBuilderPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.id as string;
  
  const [event, setEvent] = useState<any>(null);
  const [fields, setFields] = useState<FormField[]>(DEFAULT_FORM_SCHEMA);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [editingFieldId, setEditingFieldId] = useState<string | null>(null);
  
  // Load event data
  useEffect(() => {
    fetchEvent();
  }, [eventId]);
  
  const fetchEvent = async () => {
    try {
      const response = await fetch(`/api/events/${eventId}`);
      const data = await response.json();
      
      if (response.ok) {
        setEvent(data.data.event);
        const normalizedSchema = normalizeFormSchema(data.data.event.formSchema);
        if (normalizedSchema.length > 0) {
          setFields(normalizedSchema);
        }
      }
    } catch (error) {
      console.error('Failed to load event:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch(`/api/events/${eventId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formSchema: fields }),
      });
      
      if (response.ok) {
        setHasUnsavedChanges(false);
        alert('Registration form saved successfully!');
      } else {
        alert('Failed to save registration form');
      }
    } catch (error) {
      alert('Error saving registration form');
    } finally {
      setSaving(false);
    }
  };
  
  const addField = (type: FieldType, label: string, required: boolean = false) => {
    const newField: FormField = {
      id: `field_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      label,
      required,
      order: fields.length,
      validation: type === 'file' ? { maxSizeMB: 5 } : {},
    };
    
    setFields((prev) => [...prev, newField]);
    setHasUnsavedChanges(true);
  };
  
  const addQuickField = (quickField: typeof QUICK_ADD_FIELDS[0]) => {
    const newField: FormField = {
      id: `field_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: quickField.type,
      label: quickField.label,
      placeholder: quickField.placeholder,
      required: quickField.required,
      order: fields.length,
      options: quickField.options,
      validation: quickField.validation || {},
    };
    
    setFields((prev) => [...prev, newField]);
    setHasUnsavedChanges(true);
  };
  
  const updateField = (id: string, updates: Partial<FormField>) => {
    setFields((prev) =>
      prev.map((f) => (f.id === id ? { ...f, ...updates } : f))
    );
    setHasUnsavedChanges(true);
  };
  
  const deleteField = (id: string) => {
    // Prevent deletion of default fields
    const field = fields.find((f) => f.id === id);
    if (field && ['name', 'email', 'phone'].includes(field.id)) {
      alert('Cannot delete default fields (Name, Email, Phone)');
      return;
    }
    
    setFields((prev) => prev.filter((f) => f.id !== id).map((f, i) => ({ ...f, order: i })));
    setHasUnsavedChanges(true);
  };
  
  const moveFieldUp = (index: number) => {
    // Prevent moving default fields above first position
    if (index <= 2) return; // First 3 are Name, Email, Phone
    
    const newFields = [...fields];
    [newFields[index - 1], newFields[index]] = [newFields[index], newFields[index - 1]];
    newFields.forEach((f, i) => (f.order = i));
    setFields(newFields);
    setHasUnsavedChanges(true);
  };
  
  const moveFieldDown = (index: number) => {
    if (index === fields.length - 1) return;
    
    const newFields = [...fields];
    [newFields[index], newFields[index + 1]] = [newFields[index + 1], newFields[index]];
    newFields.forEach((f, i) => (f.order = i));
    setFields(newFields);
    setHasUnsavedChanges(true);
  };
  
  // HTML5 Drag and Drop
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  
  const handleDragStart = (e: React.DragEvent, index: number) => {
    // Prevent dragging default fields
    if (index < 3) {
      e.preventDefault();
      return;
    }
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };
  
  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index || index < 3) return;
    
    const newFields = [...fields];
    const draggedField = newFields[draggedIndex];
    newFields.splice(draggedIndex, 1);
    newFields.splice(index, 0, draggedField);
    newFields.forEach((f, i) => (f.order = i));
    
    setFields(newFields);
    setDraggedIndex(index);
  };
  
  const handleDragEnd = () => {
    setDraggedIndex(null);
    setHasUnsavedChanges(true);
  };
  
  if (loading) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-forest-emerald" />
      </div>
    );
  }
  
  if (!event) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-heading font-bold text-gray-900 mb-2">Event Not Found</h2>
          <button
            onClick={() => router.push('/dashboard')}
            className="text-forest-emerald hover:underline"
          >
            Go back to dashboard
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-canvas">
      <EventWorkspaceNav eventId={eventId} eventName={event.name} currentPage="form-builder" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-heading font-bold text-gray-900">
              Registration Form Builder
            </h1>
            <p className="text-gray-600 mt-2">
              Customize the registration form fields for your event
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            {hasUnsavedChanges && (
              <span className="text-sm text-terracotta font-medium">
                Unsaved changes
              </span>
            )}
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="inline-flex items-center gap-2 px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
            >
              <Eye size={20} />
              {showPreview ? 'Hide' : 'Show'} Preview
            </button>
            <button
              onClick={handleSave}
              disabled={saving || !hasUnsavedChanges}
              className="inline-flex items-center gap-2 px-6 py-3 bg-forest-emerald text-white rounded-lg hover:bg-forest-emerald-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {saving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
              Save Form
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form Builder */}
          <div className="space-y-6">
            {/* Quick Add Chips */}
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <h3 className="text-lg font-heading font-semibold text-gray-900 mb-4">
                Quick Add Fields
              </h3>
              <div className="flex flex-wrap gap-2">
                {QUICK_ADD_FIELDS.map((qf) => (
                  <button
                    key={qf.label}
                    onClick={() => addQuickField(qf)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-forest-emerald-soft text-forest-emerald rounded-lg hover:bg-forest-emerald hover:text-white transition-colors text-sm font-medium"
                  >
                    <Plus size={16} />
                    {qf.label}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Form Fields */}
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <h3 className="text-lg font-heading font-semibold text-gray-900 mb-4">
                Form Fields
              </h3>
              
              <div className="space-y-3 mb-6">
                {fields.map((field, index) => {
                  const isDefault = ['name', 'email', 'phone'].includes(field.id);
                  const isEditing = editingFieldId === field.id;
                  
                  return (
                    <div
                      key={field.id}
                      draggable={!isDefault}
                      onDragStart={(e) => handleDragStart(e, index)}
                      onDragOver={(e) => handleDragOver(e, index)}
                      onDragEnd={handleDragEnd}
                      className={`p-4 border-2 rounded-lg transition-all ${
                        draggedIndex === index
                          ? 'border-forest-emerald bg-forest-emerald-soft'
                          : 'border-gray-200'
                      } ${isDefault ? 'bg-gray-50' : 'cursor-move'}`}
                    >
                      {isEditing ? (
                        // Edit Mode
                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Field Label
                            </label>
                            <input
                              type="text"
                              value={field.label}
                              onChange={(e) => updateField(field.id, { label: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Field Type
                            </label>
                            <select
                              value={field.type}
                              onChange={(e) => updateField(field.id, { type: e.target.value as FieldType })}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                            >
                              {FIELD_TYPES.map((ft) => (
                                <option key={ft.value} value={ft.value}>
                                  {ft.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          
                          {/* Options for dropdown, radio, checkbox */}
                          {['dropdown', 'radio', 'checkbox'].includes(field.type) && (
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Options (comma separated)
                              </label>
                              <input
                                type="text"
                                value={(field.options || []).join(', ')}
                                onChange={(e) => updateField(field.id, { 
                                  options: e.target.value.split(',').map(o => o.trim()).filter(Boolean)
                                })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                                placeholder="Option 1, Option 2, Option 3"
                              />
                            </div>
                          )}
                          
                          {/* Validation Rules */}
                          {field.type === 'short_text' && (
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Min Length
                                </label>
                                <input
                                  type="number"
                                  value={field.validation?.minLength || ''}
                                  onChange={(e) => updateField(field.id, { 
                                    validation: { ...field.validation, minLength: parseInt(e.target.value) || undefined }
                                  })}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                                  placeholder="Min"
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Max Length
                                </label>
                                <input
                                  type="number"
                                  value={field.validation?.maxLength || ''}
                                  onChange={(e) => updateField(field.id, { 
                                    validation: { ...field.validation, maxLength: parseInt(e.target.value) || undefined }
                                  })}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                                  placeholder="Max"
                                />
                              </div>
                            </div>
                          )}
                          
                          {field.type === 'number' && (
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Min Value
                                </label>
                                <input
                                  type="number"
                                  value={field.validation?.min || ''}
                                  onChange={(e) => updateField(field.id, { 
                                    validation: { ...field.validation, min: parseInt(e.target.value) || undefined }
                                  })}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                                  placeholder="Min"
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Max Value
                                </label>
                                <input
                                  type="number"
                                  value={field.validation?.max || ''}
                                  onChange={(e) => updateField(field.id, { 
                                    validation: { ...field.validation, max: parseInt(e.target.value) || undefined }
                                  })}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                                  placeholder="Max"
                                />
                              </div>
                            </div>
                          )}
                          
                          {field.type === 'file' && (
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Max File Size (MB)
                              </label>
                              <input
                                type="number"
                                value={field.validation?.maxSizeMB || 5}
                                onChange={(e) => updateField(field.id, { 
                                  validation: { ...field.validation, maxSizeMB: parseInt(e.target.value) || 5 }
                                })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                                placeholder="5"
                              />
                            </div>
                          )}
                          
                          <div className="flex items-center justify-between pt-2 border-t">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={field.required}
                                onChange={(e) => updateField(field.id, { required: e.target.checked })}
                                className="w-4 h-4 text-forest-emerald focus:ring-forest-emerald border-gray-300 rounded"
                              />
                              <span className="text-sm font-medium text-gray-700">Required Field</span>
                            </label>
                            
                            <button
                              onClick={() => setEditingFieldId(null)}
                              className="text-sm text-forest-emerald hover:underline font-medium"
                            >
                              Done
                            </button>
                          </div>
                        </div>
                      ) : (
                        // View Mode
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 flex-1">
                            {!isDefault && (
                              <div className="flex flex-col gap-1">
                                <button
                                  onClick={() => moveFieldUp(index)}
                                  disabled={index <= 3}
                                  className="p-1 rounded hover:bg-gray-100 disabled:opacity-30"
                                >
                                  <ChevronUp size={16} />
                                </button>
                                <button
                                  onClick={() => moveFieldDown(index)}
                                  disabled={index === fields.length - 1}
                                  className="p-1 rounded hover:bg-gray-100 disabled:opacity-30"
                                >
                                  <ChevronDown size={16} />
                                </button>
                              </div>
                            )}
                            
                            {!isDefault && <GripVertical size={18} className="text-gray-400" />}
                            
                            <div className="flex-1">
                              <p className="font-medium text-gray-900">
                                {field.label}
                                {field.required && <span className="text-terracotta ml-1">*</span>}
                                {isDefault && (
                                  <span className="ml-2 text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded">
                                    Default
                                  </span>
                                )}
                              </p>
                              <p className="text-sm text-gray-500 capitalize">
                                {FIELD_TYPES.find((ft) => ft.value === field.type)?.label}
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setEditingFieldId(field.id)}
                              className="p-2 rounded hover:bg-gray-100 text-gray-600"
                            >
                              <Settings size={18} />
                            </button>
                            {!isDefault && (
                              <button
                                onClick={() => deleteField(field.id)}
                                className="p-2 rounded hover:bg-red-50 text-red-600"
                              >
                                <Trash2 size={18} />
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              
              {/* Add Custom Field */}
              <div className="border-t pt-4">
                <select
                  onChange={(e) => {
                    const type = e.target.value as FieldType;
                    if (type) {
                      addField(type, `New ${FIELD_TYPES.find(ft => ft.value === type)?.label}`, false);
                      e.target.value = '';
                    }
                  }}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                  defaultValue=""
                >
                  <option value="" disabled>+ Add Custom Field</option>
                  {FIELD_TYPES.map((ft) => (
                    <option key={ft.value} value={ft.value}>
                      {ft.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          
          {/* Live Preview */}
          {showPreview && (
            <div className="lg:sticky lg:top-8 h-fit">
              <div className="bg-white rounded-xl p-6 border border-gray-200">
                <h3 className="text-lg font-heading font-semibold text-gray-900 mb-4">
                  Live Preview
                </h3>
                <div className="border border-gray-200 rounded-lg p-6">
                  <DynamicFormRenderer 
                    fields={fields} 
                    eventId={eventId}
                    previewMode
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
